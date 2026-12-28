using System;
using System.Diagnostics;
using System.Runtime.InteropServices;
using System.Threading;
namespace SCDDB {
 internal static class HotkeyHelper {
  [DllImport("user32.dll")]static extern short GetAsyncKeyState(int key);
  static bool Down(int key){return (GetAsyncKeyState(key)&0x8000)!=0;}
  internal static int Run(string[] args){
   int parentId,modifiers,key;if(!Int32.TryParse(args[1],out parentId)||!Int32.TryParse(args[2],out modifiers)||!Int32.TryParse(args[3],out key)||key<1||key>255||(modifiers&~7)!=0)return 2;
   try{using(var parent=Process.GetProcessById(parentId)){bool pressed=false;int parentTicks=0;while(true){if(parentTicks++%100==0&&parent.HasExited)return 0;
    bool current=Down(key)&&Down(17)==((modifiers&2)!=0)&&Down(16)==((modifiers&4)!=0)&&Down(18)==((modifiers&1)!=0);
    if(current&&!pressed){Console.WriteLine("toggle");Console.Out.Flush();}pressed=current;Thread.Sleep(10);
   }}}catch(ArgumentException){return 0;}catch(System.IO.IOException){return 0;}
  }
 }
}
