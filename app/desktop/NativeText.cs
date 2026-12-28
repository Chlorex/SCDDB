using System;
using System.Collections.Generic;
using System.IO;
using System.Reflection;
using System.Web.Script.Serialization;
namespace SCDDB {
 internal static class NativeText {
  private static Dictionary<string,Dictionary<string,string>> dictionaries;
  internal static string Language="de";
  private static string cachedFile;private static DateTime written=DateTime.MinValue;private static long length=-1;
  internal static bool Refresh(string directory) {
   try {var file=Path.Combine(directory,"language.txt");var info=new FileInfo(file);if(file==cachedFile&&info.Exists&&info.LastWriteTimeUtc==written&&info.Length==length)return false;var value=DashboardAppearance.ReadText(file).Trim();cachedFile=file;written=info.LastWriteTimeUtc;length=info.Length;if((value=="de"||value=="en"||value=="fr")&&value!=Language){Language=value;return true;} } catch { }
   return false;
  }
  internal static string T(string key) {
   try {
    if(dictionaries==null)using(var stream=Assembly.GetExecutingAssembly().GetManifestResourceStream("SCDDB.locales.json"))using(var reader=new StreamReader(stream))dictionaries=new JavaScriptSerializer().Deserialize<Dictionary<string,Dictionary<string,string>>>(reader.ReadToEnd());
    string value;if(dictionaries[Language].TryGetValue(key,out value))return value;
   } catch { }
   return key;
  }
 }
}
