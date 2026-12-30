// Audio avanzado del panel: dispositivos de salida, micrófono y volumen por aplicación.
// Recorre las sesiones de TODOS los dispositivos activos (el mezclador de Windows solo enseña las del
// dispositivo elegido, por eso a veces "faltan" apps como juegos que suenan por otra salida).
using System;
using System.Collections.Generic;
using System.Runtime.InteropServices;

namespace Panel {
  [StructLayout(LayoutKind.Sequential)] public struct PropKey { public Guid fmt; public int pid; }
  [StructLayout(LayoutKind.Sequential)] public struct PropVar { public short vt; short r1, r2, r3; public IntPtr p; IntPtr p2; }

  [ComImport, Guid("886d8eeb-8cf2-4446-8d02-cdba1dbdcf99"), InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]
  interface IPropertyStore { int GetCount(out int c); int GetAt(int i, out PropKey k); int GetValue(ref PropKey k, out PropVar v); }

  [ComImport, Guid("D666063F-1587-4E43-81F1-B948E807363F"), InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]
  interface IDev {
    int Activate(ref Guid id, int ctx, IntPtr p, [MarshalAs(UnmanagedType.IUnknown)] out object o);
    int OpenPropertyStore(int access, out IPropertyStore ps);
    int GetId([MarshalAs(UnmanagedType.LPWStr)] out string id);
    int GetState(out int st);
  }
  [ComImport, Guid("0BD7A1BE-7A1A-44DB-8397-CC5392387B5E"), InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]
  interface IDevCollection { int GetCount(out int c); int Item(int i, out IDev d); }
  [ComImport, Guid("A95664D2-9614-4F35-A746-DE8DB63617E6"), InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]
  interface IDevEnum {
    int EnumAudioEndpoints(int flow, int mask, out IDevCollection c);
    int GetDefaultAudioEndpoint(int flow, int role, out IDev d);
  }

  [ComImport, Guid("5CDF2C82-841E-4546-9722-0CF74078229A"), InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]
  interface IEpVol {
    int a(); int b(); int c(); int d();
    int SetMasterVolumeLevelScalar(float level, Guid ctx);
    int e();
    int GetMasterVolumeLevelScalar(out float level);
    int f(); int g(); int h(); int i();
    int SetMute([MarshalAs(UnmanagedType.Bool)] bool mute, Guid ctx);
    int GetMute(out bool mute);
  }

  // Interfaz no documentada (estable desde Windows 7) que usa el propio Windows para cambiar la salida por defecto.
  [ComImport, Guid("F8679F50-850A-41CF-9C72-430F290290C8"), InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]
  interface IPolicyConfig {
    int a(); int b(); int c(); int d(); int e(); int f(); int g(); int h(); int i(); int j();
    int SetDefaultEndpoint([MarshalAs(UnmanagedType.LPWStr)] string id, int role);
  }

  [ComImport, Guid("77AA99A0-1BD6-484F-8BC7-2C654C9A9B6F"), InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]
  interface ISessMgr2 { int a(); int b(); int GetSessionEnumerator(out ISessEnum e); }
  [ComImport, Guid("E2F5BB11-0570-40CA-ACDD-3AA01277DEE8"), InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]
  interface ISessEnum { int GetCount(out int c); int GetSession(int i, [MarshalAs(UnmanagedType.IUnknown)] out object s); }
  [ComImport, Guid("bfb7ff88-7239-4fc9-8fa2-07c950be9c6d"), InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]
  interface ISessCtl2 {
    int GetState(out int st);
    int a(); int b(); int c(); int d(); int e(); int f(); int g(); int h(); int i(); int j();
    int GetProcessId(out uint pid);
  }
  [ComImport, Guid("87CE5498-68D6-44E5-9215-6DA47EF883D8"), InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]
  interface ISimpleVol {
    int SetMasterVolume(float v, ref Guid ctx);
    int GetMasterVolume(out float v);
    int SetMute([MarshalAs(UnmanagedType.Bool)] bool m, ref Guid ctx);
    int GetMute(out bool m);
  }

  public class Salida { public string id; public string nombre; public bool actual; }
  public class Sesion { public uint pid; public float vol; public bool mute; }

  public static class Audio2 {
    // Se crea por CLSID y no con "new": agent.ps1 ya usa la misma clase COM con otro tipo .NET y chocarían.
    static IDevEnum En() { return (IDevEnum)Activator.CreateInstance(Type.GetTypeFromCLSID(new Guid("BCDE0395-E52F-467C-8E3D-C4579291692E"))); }
    static string Nombre(IDev d) {
      IPropertyStore ps; d.OpenPropertyStore(0, out ps);
      var k = new PropKey { fmt = new Guid("a45c254e-df1c-4efd-8020-67d146a850e0"), pid = 14 };
      PropVar v; ps.GetValue(ref k, out v);
      return v.vt == 31 ? Marshal.PtrToStringUni(v.p) : "";
    }
    static List<IDev> Activos(int flow) {
      var r = new List<IDev>(); IDevCollection c; En().EnumAudioEndpoints(flow, 1, out c);
      int n; c.GetCount(out n);
      for (int i = 0; i < n; i++) { IDev d; c.Item(i, out d); r.Add(d); }
      return r;
    }
    // flow 0: salidas (altavoces, cascos); flow 1: entradas (micrófonos).
    public static List<Salida> Salidas() { return Dispositivos(0); }
    public static List<Salida> Entradas() { return Dispositivos(1); }
    static List<Salida> Dispositivos(int flow) {
      IDev def; string defId = "";
      try { En().GetDefaultAudioEndpoint(flow, 1, out def); def.GetId(out defId); } catch { }
      var r = new List<Salida>();
      foreach (var d in Activos(flow)) { string id; d.GetId(out id); r.Add(new Salida { id = id, nombre = Nombre(d), actual = id == defId }); }
      return r;
    }
    public static void Usar(string id) {
      var p = (IPolicyConfig)Activator.CreateInstance(Type.GetTypeFromCLSID(new Guid("870af99c-171d-4f9e-af0d-e63df40c2bc9")));
      for (int role = 0; role < 3; role++) p.SetDefaultEndpoint(id, role);
    }
    static IEpVol Mic() {
      IDev d; En().GetDefaultAudioEndpoint(1, 1, out d);
      Guid iid = typeof(IEpVol).GUID; object o; d.Activate(ref iid, 23, IntPtr.Zero, out o);
      return o as IEpVol;
    }
    public static bool HayMic() { try { IDev d; return En().GetDefaultAudioEndpoint(1, 1, out d) == 0 && d != null; } catch { return false; } }
    public static bool MicMuted() { bool m; Mic().GetMute(out m); return m; }
    public static bool MicToggle() { var v = Mic(); bool m; v.GetMute(out m); v.SetMute(!m, Guid.Empty); return !m; }

    static IEnumerable<object> Sesiones() {
      foreach (var d in Activos(0)) {
        Guid iid = typeof(ISessMgr2).GUID; object o;
        if (d.Activate(ref iid, 23, IntPtr.Zero, out o) != 0) continue;
        ISessEnum e; (o as ISessMgr2).GetSessionEnumerator(out e);
        int n; e.GetCount(out n);
        for (int i = 0; i < n; i++) {
          object s; e.GetSession(i, out s);
          int st; ((ISessCtl2)s).GetState(out st);
          if (st != 2) yield return s; // 2 = caducada
        }
      }
    }
    public static List<Sesion> Apps() {
      var r = new List<Sesion>();
      foreach (var s in Sesiones()) {
        uint pid; ((ISessCtl2)s).GetProcessId(out pid);
        var v = (ISimpleVol)s; float vol; bool m; v.GetMasterVolume(out vol); v.GetMute(out m);
        r.Add(new Sesion { pid = pid, vol = vol, mute = m });
      }
      return r;
    }
    // Aplica a todas las sesiones de esos procesos, en todos los dispositivos. vol < 0 = no tocar; mute -1 = no tocar.
    public static void Fijar(uint[] pids, float vol, int mute) {
      var set = new HashSet<uint>(pids); Guid g = Guid.Empty;
      foreach (var s in Sesiones()) {
        uint pid; ((ISessCtl2)s).GetProcessId(out pid);
        if (!set.Contains(pid)) continue;
        var v = (ISimpleVol)s;
        if (vol >= 0) v.SetMasterVolume(vol, ref g);
        if (mute >= 0) v.SetMute(mute == 1, ref g);
      }
    }
  }
}
