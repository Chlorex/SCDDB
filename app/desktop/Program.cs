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
        internal static bool HasQuery(Uri uri,string name,string expected){foreach(var part in uri.Query.TrimStart('?').Split('&')){var pair=part.Split(new[]{'='},2);if(Uri.UnescapeDataString(pair[0])==name&&pair.Length==2&&Uri.UnescapeDataString(pair[1])==expected)return true;}return false;}
        internal static string DataDirectory(){return Environment.GetEnvironmentVariable("SCDDB_DATA")??Environment.GetEnvironmentVariable("CITIZEN_HUD_DATA")??Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),"SCDDB");}
        internal static bool IsSession(string value, int port) {
            if (!IsLocal(value, port)) return false;
            var u = new Uri(value);
            return u.AbsolutePath == "/" && u.Query == "" && Regex.IsMatch(u.Fragment, "^#[a-f0-9]{64}$");
        }
        internal static bool IsExternal(string value) {
            Uri u;
            if (!Uri.TryCreate(value, UriKind.Absolute, out u) || u.Scheme != "https" || u.UserInfo != "" || !u.IsDefaultPort) return false;
            return u.Host == "www.paypal.com" || u.Host == "www.projekt1492.de" || u.Host == "projekt1492.de" || u.Host == "discord.projekt1492.de" ||
                u.Host == "robertsspaceindustries.com" || u.Host == "github.com";
        }
    }

    internal static class Program {
        [STAThread]
        private static int Main(string[] args) {
            if(args.Length==4&&args[0]=="--hotkey-helper")return HotkeyHelper.Run(args);
            Application.EnableVisualStyles();
            Application.SetCompatibleTextRenderingDefault(false);
            int port;
            if (!Int32.TryParse(Environment.GetEnvironmentVariable("SCDDB_PORT") ?? Environment.GetEnvironmentVariable("CITIZEN_HUD_PORT") ?? "29420", out port) || port < 1 || port > 65535) return 2;
            var identity = WindowsIdentity.GetCurrent().User.Value + "." + port;
            var suffix = "SCDDB.Desktop." + identity;
            var dashboardOnly=Array.IndexOf(args,"--dashboard")>=0;
            var overlayOnly=Array.IndexOf(args,"--overlay")>=0;var closeOverlayOnly=Array.IndexOf(args,"--close-overlay")>=0;
            bool created;
            using (var mutex = new Mutex(false, "Local\\" + suffix, out created))
            using (var open = new EventWaitHandle(false, EventResetMode.AutoReset, "Local\\" + suffix + ".Open"))
            using (var dashboard = new EventWaitHandle(false, EventResetMode.AutoReset, "Local\\" + suffix + ".Dashboard"))
            using (var overlay = new EventWaitHandle(false, EventResetMode.AutoReset, "Local\\" + suffix + ".Overlay"))
            using (var closeOverlay = new EventWaitHandle(false, EventResetMode.AutoReset, "Local\\" + suffix + ".CloseOverlay")) {
                bool ownsMutex;try{ownsMutex=mutex.WaitOne(0);}catch(AbandonedMutexException){ownsMutex=true;}
                if (!ownsMutex) { if(closeOverlayOnly){closeOverlay.Set();return 0;}if(overlayOnly)overlay.Set();else if(dashboardOnly)dashboard.Set();else open.Set(); return 0; }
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
        private bool mainRecovery;
        private ToolStripItem openMenu,dashboardMenu,reactivateMenu,donateMenu,exitMenu;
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
        private string sessionText;private DateTime sessionWritten;private long sessionLength=-1;
        private bool ready, exiting, promptOpen, initialized, checking;
        private DateTime? backendFailedAt;
        private DateTime appearanceWritten=DateTime.MinValue;
        private long appearanceLength=-1;
        private EventWaitHandle closeOverlaySignal;private RegisteredWaitHandle closeOverlayRegistration;
        private bool mainFullscreen;private Rectangle mainBounds;private FormWindowState mainState;
        [DllImport("user32.dll",EntryPoint="GetWindowLongW")]private static extern int MainGetStyle(IntPtr h,int index);
        [DllImport("user32.dll",EntryPoint="SetWindowLongW")]private static extern int MainSetStyle(IntPtr h,int index,int value);


        internal MainWindow(int value, EventWaitHandle signal,EventWaitHandle dashboardEvent,EventWaitHandle overlayEvent,bool startDashboard,bool startOverlay) {
            port=value; reopen=signal; origin="http://127.0.0.1:"+port;
            dashboardSignal=dashboardEvent;overlaySignal=overlayEvent;closeOverlaySignal=new EventWaitHandle(false,EventResetMode.AutoReset,"Local\\SCDDB.Desktop."+WindowsIdentity.GetCurrent().User.Value+"."+port+".CloseOverlay");dashboardOnly=startDashboard;pendingDashboard=startDashboard;pendingOverlay=startOverlay;
            dataDir=Policy.DataDirectory();
            Directory.CreateDirectory(dataDir);
            NativeText.Refresh(dataDir);
            http=new HttpClient(new HttpClientHandler { UseProxy=false }); http.Timeout=TimeSpan.FromSeconds(1.5);
            Text="SCDDB"; Size=new Size(1140,940); MinimumSize=new Size(760,640);
            StartPosition=FormStartPosition.CenterScreen; BackColor=Color.FromArgb(8,18,24);
            using(var stream=Assembly.GetExecutingAssembly().GetManifestResourceStream("SCDDB.ico")) Icon=new Icon(stream);
            loading=new Label { Dock=DockStyle.Fill, ForeColor=Color.FromArgb(117,233,241), TextAlign=ContentAlignment.MiddleCenter, Font=new Font("Segoe UI",12), Text=NativeText.T("SCDDB wird gestartet …") }; Controls.Add(loading);
            menu=new ContextMenuStrip();
            openMenu=menu.Items.Add(NativeText.T("Öffnen"),null,delegate { ShowMain(); });
            dashboardMenu=menu.Items.Add(NativeText.T("Dashboard"),null,delegate { OpenDashboard(); });
            reactivateMenu=menu.Items.Add(NativeText.T("Fensteranzeige reaktivieren"),null,async delegate { await ReactivateOverlay(); });
            reactivateMenu.ToolTipText=NativeText.T("Mit diesem Button wird das Menü des Vollbild-Fenstermodus wieder bedienbar");
            donateMenu=menu.Items.Add(NativeText.T("Spenden"),null,delegate { OpenExternal(Policy.Donation); });
            exitMenu=menu.Items.Add(NativeText.T("Schließen"),null,async delegate { try{await ExitApplication();}catch(Exception failure){Trace.TraceError(failure.ToString());exiting=true;Close();} });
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
                closeOverlayRegistration=ThreadPool.RegisterWaitForSingleObject(closeOverlaySignal,delegate {if(!IsDisposed&&IsHandleCreated)try{BeginInvoke((Action)delegate{pendingOverlay=false;if(overlayDashboardWindow!=null&&!overlayDashboardWindow.IsDisposed)overlayDashboardWindow.Close();overlayDashboardWindow=null;});}catch(InvalidOperationException){}},null,Timeout.Infinite,false);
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
                    if(Policy.IsLocal(e.Uri,port)&&new Uri(e.Uri).AbsolutePath=="/dashboard"&&!Policy.HasQuery(new Uri(e.Uri),"embedded","1")){e.Cancel=true;ShowMain();var destination=new UriBuilder(e.Uri);destination.Query=new Uri(e.Uri).Query.TrimStart('?')+"&embedded=1&window=window-32";BeginInvoke((Action)delegate{web.CoreWebView2.Navigate(destination.Uri.AbsoluteUri);});return;}
                    if(!Policy.IsLocal(e.Uri,port)){ e.Cancel=true; if(e.IsUserInitiated)OpenExternal(e.Uri); }
                };
                web.CoreWebView2.NewWindowRequested+=delegate(object sender,CoreWebView2NewWindowRequestedEventArgs e) {
                    e.Handled=true; if(e.IsUserInitiated) OpenExternal(e.Uri);
                };
                web.CoreWebView2.WebMessageReceived+=async delegate(object sender,CoreWebView2WebMessageReceivedEventArgs e) {
                    if(!Policy.IsLocal(e.Source,port) || (new Uri(e.Source).AbsolutePath!="/"&&new Uri(e.Source).AbsolutePath!="/obs-kacheln"&&new Uri(e.Source).AbsolutePath!="/obs-dashboard"&&new Uri(e.Source).AbsolutePath!="/dashboard"))return;
                    string message; try { message=e.TryGetWebMessageAsString(); } catch { return; }
                    if(message=="dashboard-close"){web.CoreWebView2.Navigate(origin+"/");return;}
                    if(message=="dashboard-appearance"){mainRecovery=false;ApplyDashboardPresentation();return;}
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
                if(closeOverlaySignal.WaitOne(0))pendingOverlay=false;ready=true; loading.Visible=false; web.CoreWebView2.Navigate(sessionUrl); monitor.Start();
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
                var info=new FileInfo(Path.Combine(dataDir,"session.json"));if(sessionText==null||sessionWritten!=info.LastWriteTimeUtc||sessionLength!=info.Length){sessionText=DashboardAppearance.ReadText(info.FullName);sessionWritten=info.LastWriteTimeUtc;sessionLength=info.Length;}var session=serializer.Deserialize<Session>(sessionText);
                return Policy.IsSession(session.url,port) ? session.url : null;
            } catch { return null; }
        }

        private void OpenDashboard(){if(exiting)return;if(!ready){pendingDashboard=true;return;}pendingDashboard=false;ShowMain();web.CoreWebView2.Navigate(origin+"/dashboard?embedded=1&window=window-32");}
        private void ApplyDashboardPresentation(){if(web==null||web.CoreWebView2==null)return;var info=new FileInfo(Path.Combine(dataDir,"display-settings.json"));bool wasActive=Text=="SCDDB - Dashboard";bool isActive=web.Source!=null&&web.Source.AbsolutePath=="/dashboard";if(info.Exists&&appearanceWritten==info.LastWriteTimeUtc&&appearanceLength==info.Length&&wasActive==isActive&&!mainRecovery)return;bool active=web.Source!=null&&web.Source.AbsolutePath=="/dashboard",fullscreen=false,topmost=false,clickable=true;try{var root=new JavaScriptSerializer().Deserialize<System.Collections.Generic.Dictionary<string,object>>(DashboardAppearance.ReadText(Path.Combine(dataDir,"display-settings.json")));object raw;var control=active&&root!=null&&root.TryGetValue("dashboardPresentation",out raw)?raw as System.Collections.Generic.Dictionary<string,object>:null;if(control!=null){if(control.TryGetValue("fullscreen",out raw)&&raw is bool)fullscreen=(bool)raw;if(control.TryGetValue("topmost",out raw)&&raw is bool)topmost=(bool)raw;if(control.TryGetValue("clickable",out raw)&&raw is bool)clickable=(bool)raw;}}catch{return;}if(info.Exists){appearanceWritten=info.LastWriteTimeUtc;appearanceLength=info.Length;}if(mainRecovery)clickable=true;Text=active?"SCDDB - Dashboard":"SCDDB";if(TopMost!=topmost)TopMost=topmost;if(fullscreen!=mainFullscreen){if(fullscreen){mainBounds=Bounds;mainState=WindowState;WindowState=FormWindowState.Normal;FormBorderStyle=FormBorderStyle.None;Bounds=Screen.FromControl(this).Bounds;}else{FormBorderStyle=FormBorderStyle.Sizable;WindowState=FormWindowState.Normal;Bounds=mainBounds;WindowState=mainState;}mainFullscreen=fullscreen;web.CoreWebView2.PostWebMessageAsString(fullscreen?"fullscreen-on":"fullscreen-off");}double opacity=clickable?1:.999;if(Opacity!=opacity)Opacity=opacity;int style=MainGetStyle(Handle,-20);int updated=clickable?style&~0x20:style|0x20;if(updated!=style)MainSetStyle(Handle,-20,updated);}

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
            mainRecovery=true;if(web!=null&&web.CoreWebView2!=null){ApplyDashboardPresentation();web.CoreWebView2.PostWebMessageAsString("window-recover");}ShowMain();
            var existing=dashboardWindows.FindAll(w=>!w.IsDisposed);if(existing.Count==0){if(web==null||web.Source==null||web.Source.AbsolutePath!="/dashboard")OpenDashboard();return;}foreach(var dashboard in existing)dashboard.PresentInteractive();
        }

        private void UpdateNativeLanguage(){if(!NativeText.Refresh(dataDir))return;openMenu.Text=NativeText.T("Öffnen");dashboardMenu.Text=NativeText.T("Dashboard");reactivateMenu.Text=NativeText.T("Fensteranzeige reaktivieren");reactivateMenu.ToolTipText=NativeText.T("Mit diesem Button wird das Menü des Vollbild-Fenstermodus wieder bedienbar");donateMenu.Text=NativeText.T("Spenden");exitMenu.Text=NativeText.T("Schließen");tray.Text=NativeText.T("SCDDB · Telemetrie für OBS");foreach(var dashboard in dashboardWindows.ToArray())if(!dashboard.IsDisposed)dashboard.RefreshLanguage();}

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
                    else if(choice==DialogResult.Yes) BeginInvoke((Action)(async delegate { try{await ExitApplication();}catch(Exception failure){Trace.TraceError(failure.ToString());exiting=true;Close();} }));
                }
            } finally { promptOpen=false; }
        }

        private async Task MonitorBackend() {
            if(checking || exiting || !ready)return;ApplyDashboardPresentation();UpdateOverlayFocus();
            checking=true;
            try {
                UpdateNativeLanguage();
                if(await GetSession()!=null){backendFailedAt=null;return;}
                if(!backendFailedAt.HasValue){backendFailedAt=DateTime.UtcNow;return;}
                if(DateTime.UtcNow-backendFailedAt.Value<TimeSpan.FromSeconds(10))return;
                ShowMain();
                MessageBox.Show(this,NativeText.T("Der Telemetriedienst wurde beendet. SCDDB wird geschlossen. Bitte neu starten, um die Verbindung wiederherzustellen."),"SCDDB",MessageBoxButtons.OK,MessageBoxIcon.Information);
                await ExitApplication();
            } finally { checking=false; }
        }

        private void UpdateOverlayFocus(){
            if(overlayDashboardWindow==null||overlayDashboardWindow.IsDisposed)return;
            uint id;GetWindowThreadProcessId(GetForegroundWindow(),out id);
            bool game=false;try{if(id!=0){using(var process=Process.GetProcessById((int)id)){var name=process.ProcessName;game=name.Equals("StarCitizen",StringComparison.OrdinalIgnoreCase)||name.Equals("StarCitizen_BE",StringComparison.OrdinalIgnoreCase);}}}catch{}
            overlayDashboardWindow.SetGameFocus(game);
        }

        private async Task FactoryReset() {
            if(resetInProgress)return;resetInProgress=true;
            try {
                foreach(var dashboard in dashboardWindows.ToArray())if(!dashboard.IsDisposed)dashboard.Close();
                dashboardWindows.Clear();overlayDashboardWindow=null;pendingOverlay=false;
                await web.CoreWebView2.Profile.ClearBrowsingDataAsync();
                var session=await GetSession();if(session==null)throw new IOException("Session");
                using(var request=new HttpRequestMessage(HttpMethod.Post,origin+"/api/factory-reset")){
                    request.Headers.Add("X-Admin-Token",new Uri(session).Fragment.Substring(1));request.Headers.Add("Origin",origin);request.Content=new StringContent("{\"confirm\":true}",Encoding.UTF8,"application/json");
                    using(var response=await http.SendAsync(request)){response.EnsureSuccessStatusCode();}
                }
                session=await GetSession();if(session==null)throw new IOException("Session");web.CoreWebView2.Navigate(session);
            } catch {MessageBox.Show(this,NativeText.T("Zurücksetzen fehlgeschlagen. Bitte das Hauptfenster über die Verknüpfung öffnen."),"SCDDB");if(web!=null&&web.CoreWebView2!=null)web.CoreWebView2.Reload();}finally{resetInProgress=false;}
        }

        private async Task ExitApplication() {
            if(exiting)return;
            exiting=true; monitor.Stop(); menu.Enabled=false;
            Hide();if(web!=null)web.Visible=false;if(web!=null&&web.CoreWebView2!=null){web.CoreWebView2.Stop();web.CoreWebView2.Navigate("about:blank");}
            foreach(var dashboard in dashboardWindows.ToArray())if(!dashboard.IsDisposed)dashboard.Close();
            try {
                var deadline=DateTime.UtcNow.AddSeconds(5);var current=await GetSession();
                if(current!=null) {
                    using(var request=new HttpRequestMessage(HttpMethod.Post,origin+"/api/stop")) {
                        request.Headers.Add("X-Admin-Token",new Uri(current).Fragment.Substring(1)); request.Content=new StringContent("{}",Encoding.UTF8,"application/json");
                        using(var response=await http.SendAsync(request)){}
                    }
                    while(DateTime.UtcNow<deadline){var remaining=deadline-DateTime.UtcNow;var probe=GetSession();if(await Task.WhenAny(probe,Task.Delay(remaining))!=probe||await probe==null)break;remaining=deadline-DateTime.UtcNow;if(remaining.TotalMilliseconds>0)await Task.Delay((int)Math.Min(100,remaining.TotalMilliseconds));}
                }
            } catch { }
            // Only our own child is eligible for forced cleanup; never terminate an unrelated service.
            if(child!=null)try { if(!child.HasExited) { if(!child.WaitForExit(1000))child.Kill(); } } catch { }
            tray.Visible=false; Close();
        }

        protected override void Dispose(bool disposing) {
            if(disposing) {if(closeOverlayRegistration!=null)closeOverlayRegistration.Unregister(null);if(closeOverlaySignal!=null)closeOverlaySignal.Dispose(); if(registration!=null)registration.Unregister(null);if(dashboardRegistration!=null)dashboardRegistration.Unregister(null);if(overlayRegistration!=null)overlayRegistration.Unregister(null);foreach(var dashboard in dashboardWindows.ToArray())dashboard.Dispose();dashboardWindows.Clear();overlayDashboardWindow=null; monitor.Dispose(); tray.Dispose(); menu.Dispose(); http.Dispose(); if(child!=null)child.Dispose(); }
            base.Dispose(disposing);
        }
        private sealed class Health { public string app { get; set; } public string version { get; set; } }
        private sealed class Session { public string url { get; set; } }
    }

    internal sealed class CloseChoice : Form {
        internal CloseChoice(Icon icon) {
            Text=NativeText.T("SCDDB schließen"); Icon=icon; FormBorderStyle=FormBorderStyle.FixedDialog;
            StartPosition=FormStartPosition.CenterParent; MaximizeBox=false; MinimizeBox=false; ShowInTaskbar=false;
            AutoScaleMode=AutoScaleMode.Dpi;AutoSize=true;AutoSizeMode=AutoSizeMode.GrowAndShrink;MinimumSize=new Size(560,210);Padding=new Padding(16); Font=new Font("Segoe UI",10);
            var label=new Label { Text=NativeText.T("Soll SCDDB beendet werden oder im Systemtray weiterlaufen?\n\nIm Tray bleiben Telemetrie und OBS-Quellen aktiv."), AutoSize=true,MaximumSize=new Size(640,0),Dock=DockStyle.Top,Padding=new Padding(0,0,0,16) }; Controls.Add(label);
            var buttons=new FlowLayoutPanel { Dock=DockStyle.Bottom,AutoSize=true,AutoSizeMode=AutoSizeMode.GrowAndShrink,WrapContents=true, Padding=new Padding(8), FlowDirection=FlowDirection.RightToLeft };
            var cancel=new Button { Text=NativeText.T("Abbrechen"), DialogResult=DialogResult.Cancel, AutoSize=true, Padding=new Padding(5) };
            var tray=new Button { Text=NativeText.T("Im Tray weiterlaufen"), DialogResult=DialogResult.No, AutoSize=true, Padding=new Padding(5) };
            var exit=new Button { Text=NativeText.T("Beenden"), DialogResult=DialogResult.Yes, AutoSize=true, Padding=new Padding(5) };
            buttons.Controls.Add(cancel); buttons.Controls.Add(tray); buttons.Controls.Add(exit); Controls.Add(buttons);
            CancelButton=cancel; AcceptButton=tray;
        }
    }
}
