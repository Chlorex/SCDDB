using System.Runtime.InteropServices;
using System;
using System.Diagnostics;
using System.Drawing;
using System.IO;
using System.Net.Http;
using System.Reflection;
using System.Security.Principal;
using System.Text;
using System.Text.RegularExpressions;
using System.Threading;
using System.Threading.Tasks;
using System.Web.Script.Serialization;
using System.Windows.Forms;
using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.WinForms;

[assembly: AssemblyTitle("SCDDB")]
[assembly: AssemblyProduct("SCDDB")]
[assembly: AssemblyCompany("www.Projekt1492.de")]
[assembly: AssemblyVersion(SCDDB.BuildVersion.Windows)]
[assembly: AssemblyFileVersion(SCDDB.BuildVersion.Windows)]

namespace SCDDB {
    internal static class Policy {
        internal const string Version = BuildVersion.Value;
        internal const string Donation = "https://www.paypal.com/donate/?hosted_button_id=UEJWNQLDVGCX2";
        internal static bool IsLocal(string value, int port) {
            Uri u;
            return Uri.TryCreate(value, UriKind.Absolute, out u) && u.Scheme == "http" &&
                u.Host == "127.0.0.1" && u.Port == port && u.UserInfo == "";
        }
        internal static bool IsSession(string value, int port) {
            if (!IsLocal(value, port)) return false;
            var u = new Uri(value);
            return u.AbsolutePath == "/" && u.Query == "" && Regex.IsMatch(u.Fragment, "^#[a-f0-9]{64}$");
        }
        internal static bool IsExternal(string value) {
            Uri u;
            if (!Uri.TryCreate(value, UriKind.Absolute, out u) || (u.Scheme != "https" && !(u.Scheme == "http" && u.Host == "discord.projekt1492.de")) || u.UserInfo != "" || !u.IsDefaultPort) return false;
            return u.Host == "www.paypal.com" || u.Host == "www.projekt1492.de" || u.Host == "projekt1492.de" || u.Host == "discord.projekt1492.de" ||
                u.Host == "robertsspaceindustries.com" || u.Host == "github.com";
        }
    }

    internal static class Program {
        [STAThread]
        private static int Main(string[] args) {
            Application.EnableVisualStyles();
            Application.SetCompatibleTextRenderingDefault(false);
            int port;
            if (!Int32.TryParse(Environment.GetEnvironmentVariable("SCDDB_PORT") ?? Environment.GetEnvironmentVariable("CITIZEN_HUD_PORT") ?? "29420", out port) || port < 1 || port > 65535) return 2;
            var identity = WindowsIdentity.GetCurrent().User.Value + "." + port;
            var suffix = "SCDDB.Desktop." + identity;
            var dashboardOnly=Array.IndexOf(args,"--dashboard")>=0;
            var overlayOnly=Array.IndexOf(args,"--overlay")>=0;var closeOverlayOnly=Array.IndexOf(args,"--close-overlay")>=0;
            bool created;
            using (var mutex = new Mutex(true, "Local\\" + suffix, out created))
            using (var open = new EventWaitHandle(false, EventResetMode.AutoReset, "Local\\" + suffix + ".Open"))
            using (var dashboard = new EventWaitHandle(false, EventResetMode.AutoReset, "Local\\" + suffix + ".Dashboard"))
            using (var overlay = new EventWaitHandle(false, EventResetMode.AutoReset, "Local\\" + suffix + ".Overlay")) {
                if (!created) { if(closeOverlayOnly){using(var closeOverlay=new EventWaitHandle(false,EventResetMode.AutoReset,"Local\\"+suffix+".CloseOverlay"))closeOverlay.Set();return 0;}if(overlayOnly)overlay.Set();else if(dashboardOnly)dashboard.Set();else open.Set(); return 0; }
                if(closeOverlayOnly){mutex.ReleaseMutex();return 0;}
                try { using (var window = new MainWindow(port, open,dashboard,overlay,dashboardOnly,overlayOnly)) Application.Run(window); }
                catch { MessageBox.Show(NativeText.T("SCDDB konnte nicht gestartet werden. Bitte das vollständige ZIP neu entpacken und erneut versuchen."), "SCDDB", MessageBoxButtons.OK, MessageBoxIcon.Error); return 1; }
                finally { mutex.ReleaseMutex(); }
            }
            return 0;
        }
    }

    internal sealed class MainWindow : Form {
        [DllImport("user32.dll")] private static extern IntPtr GetForegroundWindow();
        [DllImport("user32.dll")] private static extern uint GetWindowThreadProcessId(IntPtr hWnd, out uint processId);
        private readonly int port;
        private readonly EventWaitHandle reopen;
        private readonly EventWaitHandle dashboardSignal;
        private readonly EventWaitHandle overlaySignal;
        private readonly bool dashboardOnly;
        private bool pendingDashboard;
        private bool pendingOverlay;
        private bool resetInProgress;
        private DashboardWindow dashboardWindow;
        private DashboardWindow overlayDashboardWindow;
        private readonly System.Collections.Generic.List<DashboardWindow> dashboardWindows=new System.Collections.Generic.List<DashboardWindow>();
        private readonly string origin;
        private readonly string dataDir;
        private readonly HttpClient http;
        private readonly NotifyIcon tray;
        private readonly ContextMenuStrip menu;
        private readonly Label loading;
        private readonly System.Windows.Forms.Timer monitor;
        private RegisteredWaitHandle registration;
        private RegisteredWaitHandle dashboardRegistration;
        private RegisteredWaitHandle overlayRegistration;
        private WebView2 web;
        private Process child;
        private string sessionUrl;
        private bool ready, exiting, promptOpen, initialized, checking;
        private int failures;
        private EventWaitHandle closeOverlaySignal;private RegisteredWaitHandle closeOverlayRegistration;
        private bool mainFullscreen;private Rectangle mainBounds;private FormWindowState mainState;
        [DllImport("user32.dll",EntryPoint="GetWindowLongW")]private static extern int MainGetStyle(IntPtr h,int index);
        [DllImport("user32.dll",EntryPoint="SetWindowLongW")]private static extern int MainSetStyle(IntPtr h,int index,int value);


        internal MainWindow(int value, EventWaitHandle signal,EventWaitHandle dashboardEvent,EventWaitHandle overlayEvent,bool startDashboard,bool startOverlay) {
            port=value; reopen=signal; origin="http://127.0.0.1:"+port;
            dashboardSignal=dashboardEvent;overlaySignal=overlayEvent;closeOverlaySignal=new EventWaitHandle(false,EventResetMode.AutoReset,"Local\\SCDDB.Desktop."+WindowsIdentity.GetCurrent().User.Value+"."+port+".CloseOverlay");dashboardOnly=startDashboard;pendingDashboard=startDashboard;pendingOverlay=startOverlay;
            dataDir=Environment.GetEnvironmentVariable("SCDDB_DATA") ?? Environment.GetEnvironmentVariable("CITIZEN_HUD_DATA") ?? Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),"SCDDB");
            Directory.CreateDirectory(dataDir);
            NativeText.Refresh(dataDir);
            http=new HttpClient(new HttpClientHandler { UseProxy=false }); http.Timeout=TimeSpan.FromSeconds(1.5);
            Text="SCDDB"; Size=new Size(1140,940); MinimumSize=new Size(760,640);
            StartPosition=FormStartPosition.CenterScreen; BackColor=Color.FromArgb(8,18,24);
            using(var stream=Assembly.GetExecutingAssembly().GetManifestResourceStream("SCDDB.ico")) Icon=new Icon(stream);
            loading=new Label { Dock=DockStyle.Fill, ForeColor=Color.FromArgb(117,233,241), TextAlign=ContentAlignment.MiddleCenter, Font=new Font("Segoe UI",12), Text=NativeText.T("SCDDB wird gestartet …") }; Controls.Add(loading);
            menu=new ContextMenuStrip();
            menu.Items.Add(NativeText.T("Öffnen"),null,delegate { ShowMain(); });
            menu.Items.Add(NativeText.T("Dashboard"),null,delegate { OpenDashboard(); });
            var reactivate=menu.Items.Add(NativeText.T("Fensteranzeige reaktivieren"),null,async delegate { await ReactivateOverlay(); });
            reactivate.ToolTipText=NativeText.T("Mit diesem Button wird das Menü des Vollbild-Fenstermodus wieder bedienbar");
            menu.Items.Add(NativeText.T("Spenden"),null,delegate { OpenExternal(Policy.Donation); });
            menu.Items.Add(NativeText.T("Schließen"),null,async delegate { await ExitApplication(); });
            tray=new NotifyIcon { Icon=Icon, Text=NativeText.T("SCDDB · Telemetrie für OBS"), ContextMenuStrip=menu, Visible=true };
            tray.DoubleClick+=delegate { ShowMain(); };
            monitor=new System.Windows.Forms.Timer { Interval=1500 }; monitor.Tick+=async delegate { await MonitorBackend(); };
            Shown+=async delegate { if(initialized)return;initialized=true;await Initialize(); };
            FormClosing+=OnClosing;
            HandleCreated+=delegate {
                if(registration!=null)registration.Unregister(null);
                if(dashboardRegistration!=null)dashboardRegistration.Unregister(null);
                if(overlayRegistration!=null)overlayRegistration.Unregister(null);if(closeOverlayRegistration!=null)closeOverlayRegistration.Unregister(null);
                registration=ThreadPool.RegisterWaitForSingleObject(reopen,delegate {
                    if(!IsDisposed && IsHandleCreated) try { BeginInvoke((Action)ShowMain); } catch(InvalidOperationException) { }
                },null,Timeout.Infinite,false);
                dashboardRegistration=ThreadPool.RegisterWaitForSingleObject(dashboardSignal,delegate {if(!IsDisposed&&IsHandleCreated)try{BeginInvoke((Action)OpenDashboard);}catch(InvalidOperationException){}},null,Timeout.Infinite,false);
                overlayRegistration=ThreadPool.RegisterWaitForSingleObject(overlaySignal,delegate {if(!IsDisposed&&IsHandleCreated)try{BeginInvoke((Action)OpenOverlayDashboard);}catch(InvalidOperationException){}},null,Timeout.Infinite,false);
                closeOverlayRegistration=ThreadPool.RegisterWaitForSingleObject(closeOverlaySignal,delegate {if(!IsDisposed&&IsHandleCreated)try{BeginInvoke((Action)delegate{if(overlayDashboardWindow!=null&&!overlayDashboardWindow.IsDisposed)overlayDashboardWindow.Close();});}catch(InvalidOperationException){}},null,Timeout.Infinite,false);
            };
        }

        private async Task Initialize() {
            try {
                // Detect the runtime before starting the background service.
                CoreWebView2Environment.GetAvailableBrowserVersionString();
                web=new WebView2 { Dock=DockStyle.Fill, DefaultBackgroundColor=BackColor };
                Controls.Add(web); web.BringToFront();
                var legacyProfile=Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),"CitizenHUD","WebView2");
                var profilePath=Directory.Exists(legacyProfile)&&Environment.GetEnvironmentVariable("SCDDB_DATA")==null&&Environment.GetEnvironmentVariable("CITIZEN_HUD_DATA")==null?legacyProfile:Path.Combine(dataDir,"WebView2");
                var environment=await CoreWebView2Environment.CreateAsync(null,profilePath);
                await web.EnsureCoreWebView2Async(environment);
                if(exiting)return;
                web.CoreWebView2.Settings.AreDevToolsEnabled=false;
                web.CoreWebView2.Settings.AreDefaultScriptDialogsEnabled=true;
                web.CoreWebView2.Settings.AreDefaultContextMenusEnabled=false;
                web.CoreWebView2.Settings.IsStatusBarEnabled=false;
                web.CoreWebView2.Settings.IsWebMessageEnabled=true;
                web.CoreWebView2.NavigationStarting+=delegate(object sender,CoreWebView2NavigationStartingEventArgs e) {
                    if(e.Uri=="about:blank")return;
                    if(Policy.IsLocal(e.Uri,port)&&new Uri(e.Uri).AbsolutePath=="/dashboard"&&!new Uri(e.Uri).Query.Contains("embedded=1")){e.Cancel=true;OpenDashboard();return;}
                    if(!Policy.IsLocal(e.Uri,port)){ e.Cancel=true; if(e.IsUserInitiated)OpenExternal(e.Uri); }
                };
                web.CoreWebView2.NewWindowRequested+=delegate(object sender,CoreWebView2NewWindowRequestedEventArgs e) {
                    e.Handled=true; if(e.IsUserInitiated) OpenExternal(e.Uri);
                };
                web.CoreWebView2.WebMessageReceived+=async delegate(object sender,CoreWebView2WebMessageReceivedEventArgs e) {
                    if(!Policy.IsLocal(e.Source,port) || (new Uri(e.Source).AbsolutePath!="/"&&new Uri(e.Source).AbsolutePath!="/obs-kacheln"&&new Uri(e.Source).AbsolutePath!="/obs-dashboard"&&new Uri(e.Source).AbsolutePath!="/dashboard"))return;
                    string message; try { message=e.TryGetWebMessageAsString(); } catch { return; }
                    if(message=="dashboard-close"){web.CoreWebView2.Navigate(origin+"/");return;}
                    if(message=="dashboard-appearance"){ApplyDashboardPresentation();return;}
                    if(message=="main-open"){web.CoreWebView2.Navigate(origin+"/");ShowMain();}
                    else if(message=="donate")OpenExternal(Policy.Donation);
                    else if(message=="quit")await ExitApplication();
                    else if(message=="factory-reset")await FactoryReset();
                    else if(message=="dashboard-browser")try{Process.Start(new ProcessStartInfo(origin+"/dashboard"){UseShellExecute=true});}catch{MessageBox.Show(this,NativeText.T("Der Standardbrowser konnte nicht geöffnet werden."),"SCDDB");}
                    else if(message=="language:de"||message=="language:en"||message=="language:fr")UpdateNativeLanguage();
                };
                web.CoreWebView2.NavigationCompleted+=delegate{ApplyDashboardPresentation();};
                web.CoreWebView2.WindowCloseRequested+=delegate { Close(); };
                sessionUrl=await GetSession();
                if(exiting)return;
                if(sessionUrl==null) {
                    var exe=Path.Combine(AppDomain.CurrentDomain.BaseDirectory,"SCDDB.Telemetry.exe");
                    if(!File.Exists(exe))throw new IOException("Telemetriedienst fehlt");
                    child=Process.Start(new ProcessStartInfo(exe,"--headless") { UseShellExecute=false, CreateNoWindow=true, WorkingDirectory=AppDomain.CurrentDomain.BaseDirectory });
                    for(int i=0;i<100 && !exiting;i++) {
                        sessionUrl=await GetSession(); if(sessionUrl!=null)break;
                        await Task.Delay(150);
                    }
                }
                if(exiting)return;
                if(sessionUrl==null)throw new IOException("Telemetriedienst antwortet nicht");
                ready=true; loading.Visible=false; web.CoreWebView2.Navigate(sessionUrl); monitor.Start();
                if(pendingDashboard){OpenDashboard();}if(pendingOverlay){OpenOverlayDashboard();Hide();ShowInTaskbar=false;}return;
            } catch(WebView2RuntimeNotFoundException) {
                MessageBox.Show(this,NativeText.T("Microsoft Edge WebView2 Runtime fehlt. Bitte die Runtime von https://developer.microsoft.com/microsoft-edge/webview2/ installieren und SCDDB erneut starten."),NativeText.T("SCDDB – WebView2 erforderlich"),MessageBoxButtons.OK,MessageBoxIcon.Information);
            } catch {
                if(!exiting)MessageBox.Show(this,NativeText.T("Das Anwendungsfenster oder der lokale Telemetriedienst konnte nicht gestartet werden. Bitte das vollständige ZIP entpacken und prüfen, ob Port {port} frei ist.").Replace("{port}",port.ToString()),NativeText.T("SCDDB – Start fehlgeschlagen"),MessageBoxButtons.OK,MessageBoxIcon.Error);
            }
            await ExitApplication();
        }

        private async Task<string> GetSession() {
            try {
                var serializer=new JavaScriptSerializer();
                var health=serializer.Deserialize<Health>(await http.GetStringAsync(origin+"/health"));
                if(health.app!="scddb" || health.version!=Policy.Version)return null;
                var session=serializer.Deserialize<Session>(DashboardAppearance.ReadText(Path.Combine(dataDir,"session.json")));
                return Policy.IsSession(session.url,port) ? session.url : null;
            } catch { return null; }
        }

        private void OpenDashboard(){if(exiting)return;if(!ready){pendingDashboard=true;return;}pendingDashboard=false;ShowMain();web.CoreWebView2.Navigate(origin+"/dashboard?embedded=1&window=window-32");}
        private void ApplyDashboardPresentation(){if(web==null||web.CoreWebView2==null)return;bool active=web.Source!=null&&web.Source.AbsolutePath=="/dashboard",fullscreen=false,topmost=false,clickable=true;try{var root=new JavaScriptSerializer().Deserialize<System.Collections.Generic.Dictionary<string,object>>(DashboardAppearance.ReadText(Path.Combine(dataDir,"display-settings.json")));object raw;var control=active&&root.TryGetValue("dashboardPresentation",out raw)?raw as System.Collections.Generic.Dictionary<string,object>:null;if(control!=null){if(control.TryGetValue("fullscreen",out raw)&&raw is bool)fullscreen=(bool)raw;if(control.TryGetValue("topmost",out raw)&&raw is bool)topmost=(bool)raw;if(control.TryGetValue("clickable",out raw)&&raw is bool)clickable=(bool)raw;}}catch{}Text=active?"SCDDB - Dashboard":"SCDDB";if(TopMost!=topmost)TopMost=topmost;if(fullscreen!=mainFullscreen){if(fullscreen){mainBounds=Bounds;mainState=WindowState;WindowState=FormWindowState.Normal;FormBorderStyle=FormBorderStyle.None;Bounds=Screen.FromControl(this).Bounds;}else{FormBorderStyle=FormBorderStyle.Sizable;WindowState=FormWindowState.Normal;Bounds=mainBounds;WindowState=mainState;}mainFullscreen=fullscreen;web.CoreWebView2.PostWebMessageAsString(fullscreen?"fullscreen-on":"fullscreen-off");}double opacity=clickable?1:.999;if(Opacity!=opacity)Opacity=opacity;int style=MainGetStyle(Handle,-20);int updated=clickable?style&~0x20:style|0x20;if(updated!=style)MainSetStyle(Handle,-20,updated);}

        private void OpenOverlayDashboard(){if(exiting)return;if(!ready){pendingOverlay=true;return;}pendingOverlay=false;dashboardWindows.RemoveAll(w=>w.IsDisposed);if(overlayDashboardWindow!=null&&!overlayDashboardWindow.IsDisposed){overlayDashboardWindow.PresentInteractive();return;}overlayDashboardWindow=CreateDashboardWindow(true);overlayDashboardWindow.LanguageChanged+=UpdateNativeLanguage;dashboardWindows.Add(overlayDashboardWindow);overlayDashboardWindow.Show(this);}

        private DashboardWindow CreateDashboardWindow(bool overlay=false){int index=1;while(dashboardWindows.Exists(w=>!w.IsDisposed&&w.WindowKey=="window-"+index))index++;if(index>32)throw new InvalidOperationException("Too many dashboard windows");return new DashboardWindow(origin+"/dashboard",port,web.CoreWebView2.Environment,Icon,"window-"+index,overlay);}

        private async Task ReactivateOverlay(){
            if(exiting)return;
            try{
                using(var request=new HttpRequestMessage(HttpMethod.Post,origin+"/api/ui-session")){
                    request.Headers.Add("Origin",origin);request.Headers.Add("X-SCDDB-UI","1");
                    using(var response=await http.SendAsync(request)){
                        response.EnsureSuccessStatusCode();var session=new JavaScriptSerializer().Deserialize<System.Collections.Generic.Dictionary<string,object>>(await response.Content.ReadAsStringAsync());
                        using(var restore=new HttpRequestMessage(HttpMethod.Post,origin+"/api/settings")){
                            restore.Headers.Add("Origin",origin);restore.Headers.Add("X-Settings-Token",(string)session["token"]);restore.Content=new StringContent("{\"op\":\"window-recover\"}",Encoding.UTF8,"application/json");
                            using(var result=await http.SendAsync(restore))result.EnsureSuccessStatusCode();
                        }
                    }
                }
            }catch{MessageBox.Show(this,NativeText.T("Overlay-Steuerung nicht erreichbar. Geöffnete Fenster werden lokal reaktiviert."),"SCDDB",MessageBoxButtons.OK,MessageBoxIcon.Information);}
            var existing=dashboardWindows.FindAll(w=>!w.IsDisposed);if(existing.Count==0){OpenDashboard();return;}foreach(var dashboard in existing)dashboard.PresentInteractive();
        }

        private void UpdateNativeLanguage(){if(!NativeText.Refresh(dataDir))return;menu.Items[0].Text=NativeText.T("Öffnen");menu.Items[1].Text=NativeText.T("Dashboard");menu.Items[2].Text=NativeText.T("Fensteranzeige reaktivieren");menu.Items[2].ToolTipText=NativeText.T("Mit diesem Button wird das Menü des Vollbild-Fenstermodus wieder bedienbar");menu.Items[3].Text=NativeText.T("Spenden");menu.Items[4].Text=NativeText.T("Schließen");tray.Text=NativeText.T("SCDDB · Telemetrie für OBS");if(dashboardWindow!=null&&!dashboardWindow.IsDisposed)dashboardWindow.RefreshLanguage();}

        private void ShowMain() {
            if(exiting)return;
            ShowInTaskbar=true; Show(); if(WindowState==FormWindowState.Minimized)WindowState=FormWindowState.Normal; Activate();
        }

        private void OpenExternal(string value) {
            if(!Policy.IsExternal(value))return;
            try { Process.Start(new ProcessStartInfo(value) { UseShellExecute=true }); }
            catch { MessageBox.Show(this,NativeText.T("Der Standardbrowser konnte nicht geöffnet werden."),"SCDDB",MessageBoxButtons.OK,MessageBoxIcon.Information); }
        }

        private void OnClosing(object sender,FormClosingEventArgs e) {
            if(exiting)return;
            if(e.CloseReason==CloseReason.WindowsShutDown || e.CloseReason==CloseReason.TaskManagerClosing) {
                // Let Windows shut down; the service is also ended in this user session.
                exiting=true; tray.Visible=false; return;
            }
            e.Cancel=true;
            if(promptOpen)return;
            promptOpen=true;
            try {
                using(var dialog=new CloseChoice(Icon)) {
                    var choice=dialog.ShowDialog(this);
                    if(choice==DialogResult.No){ Hide(); ShowInTaskbar=false; tray.ShowBalloonTip(3000,NativeText.T("SCDDB läuft weiter"),NativeText.T("Telemetrie und OBS-Quellen bleiben aktiv. Rechtsklick auf das SCDDB-Symbol zum Öffnen oder Beenden."),ToolTipIcon.Info); }
                    else if(choice==DialogResult.Yes) BeginInvoke((Action)(async delegate { await ExitApplication(); }));
                }
            } finally { promptOpen=false; }
        }

        private async Task MonitorBackend() {
            if(checking || exiting || !ready)return;ApplyDashboardPresentation();UpdateOverlayFocus();
            checking=true;
            try {
                UpdateNativeLanguage();
                if(await GetSession()!=null){ failures=0;return; }
                if(++failures<3)return;
                ShowMain();
                MessageBox.Show(this,NativeText.T("Der Telemetriedienst wurde beendet. SCDDB wird geschlossen. Bitte neu starten, um die Verbindung wiederherzustellen."),"SCDDB",MessageBoxButtons.OK,MessageBoxIcon.Information);
                await ExitApplication();
            } finally { checking=false; }
        }

        private void UpdateOverlayFocus(){
            if(overlayDashboardWindow==null||overlayDashboardWindow.IsDisposed)return;
            uint id;GetWindowThreadProcessId(GetForegroundWindow(),out id);
            bool game=false;try{if(id!=0){var name=Process.GetProcessById((int)id).ProcessName;game=name.Equals("StarCitizen",StringComparison.OrdinalIgnoreCase)||name.Equals("StarCitizen_BE",StringComparison.OrdinalIgnoreCase);}}catch{}
            overlayDashboardWindow.SetGameFocus(game);
        }

        private async Task FactoryReset() {
            if(resetInProgress)return;resetInProgress=true;
            try {
                foreach(var dashboard in dashboardWindows.ToArray())if(!dashboard.IsDisposed)dashboard.Close();
                dashboardWindows.Clear();dashboardWindow=null;
                await web.CoreWebView2.Profile.ClearBrowsingDataAsync();
                var session=await GetSession();if(session==null)throw new IOException("Session");
                using(var request=new HttpRequestMessage(HttpMethod.Post,origin+"/api/factory-reset")){
                    request.Headers.Add("X-Admin-Token",new Uri(session).Fragment.Substring(1));request.Headers.Add("Origin",origin);request.Content=new StringContent("{\"confirm\":true}",Encoding.UTF8,"application/json");
                    using(var response=await http.SendAsync(request)){response.EnsureSuccessStatusCode();}
                }
                web.CoreWebView2.Navigate(session);
            } catch {MessageBox.Show(this,NativeText.T("Zurücksetzen fehlgeschlagen. Bitte das Hauptfenster über die Verknüpfung öffnen."),"SCDDB");web.CoreWebView2.Reload();}finally{resetInProgress=false;}
        }

        private async Task ExitApplication() {
            if(exiting)return;
            exiting=true; monitor.Stop(); menu.Enabled=false;
            Hide();web.Visible=false;if(web.CoreWebView2!=null){web.CoreWebView2.Stop();web.CoreWebView2.Navigate("about:blank");}
            foreach(var dashboard in dashboardWindows.ToArray())if(!dashboard.IsDisposed)dashboard.Close();
            try {
                var current=await GetSession();
                if(current!=null) {
                    using(var request=new HttpRequestMessage(HttpMethod.Post,origin+"/api/stop")) {
                        request.Headers.Add("X-Admin-Token",new Uri(current).Fragment.Substring(1)); request.Content=new StringContent("{}",Encoding.UTF8,"application/json");
                        await http.SendAsync(request);
                    }
                    for(int i=0;i<20;i++){ if(await GetSession()==null)break; await Task.Delay(100); }
                }
            } catch { }
            // Only our own child is eligible for forced cleanup; never terminate an unrelated service.
            if(child!=null)try { if(!child.HasExited) { if(!child.WaitForExit(1000))child.Kill(); } } catch { }
            tray.Visible=false; Close();
        }

        protected override void Dispose(bool disposing) {
            if(disposing) {if(closeOverlayRegistration!=null)closeOverlayRegistration.Unregister(null);if(closeOverlaySignal!=null)closeOverlaySignal.Dispose(); if(registration!=null)registration.Unregister(null);if(dashboardRegistration!=null)dashboardRegistration.Unregister(null);if(overlayRegistration!=null)overlayRegistration.Unregister(null);if(dashboardWindow!=null)dashboardWindow.Dispose(); monitor.Dispose(); tray.Dispose(); menu.Dispose(); http.Dispose(); if(child!=null)child.Dispose(); }
            base.Dispose(disposing);
        }
        private sealed class Health { public string app { get; set; } public string version { get; set; } }
        private sealed class Session { public string url { get; set; } }
    }

    internal sealed class CloseChoice : Form {
        internal CloseChoice(Icon icon) {
            Text=NativeText.T("SCDDB schließen"); Icon=icon; FormBorderStyle=FormBorderStyle.FixedDialog;
            StartPosition=FormStartPosition.CenterParent; MaximizeBox=false; MinimizeBox=false; ShowInTaskbar=false;
            AutoScaleMode=AutoScaleMode.Dpi; ClientSize=new Size(560,170); Font=new Font("Segoe UI",10);
            var label=new Label { Text=NativeText.T("Soll SCDDB beendet werden oder im Systemtray weiterlaufen?\n\nIm Tray bleiben Telemetrie und OBS-Quellen aktiv."), AutoSize=false, Location=new Point(20,18), Size=new Size(520,82) }; Controls.Add(label);
            var buttons=new FlowLayoutPanel { Dock=DockStyle.Bottom, Height=54, Padding=new Padding(8), FlowDirection=FlowDirection.RightToLeft };
            var cancel=new Button { Text=NativeText.T("Abbrechen"), DialogResult=DialogResult.Cancel, AutoSize=true, Padding=new Padding(5) };
            var tray=new Button { Text=NativeText.T("Im Tray weiterlaufen"), DialogResult=DialogResult.No, AutoSize=true, Padding=new Padding(5) };
            var exit=new Button { Text=NativeText.T("Beenden"), DialogResult=DialogResult.Yes, AutoSize=true, Padding=new Padding(5) };
            buttons.Controls.Add(cancel); buttons.Controls.Add(tray); buttons.Controls.Add(exit); Controls.Add(buttons);
            CancelButton=cancel; AcceptButton=tray;
        }
    }
}
