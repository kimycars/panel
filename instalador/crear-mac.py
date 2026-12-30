# Crea Panel-Mac.zip con "Instalar Panel.command" ejecutable (el zip guarda el permiso; un .command
# descargado suelto llega sin él y el Mac no lo abre). Uso: python instalador/crear-mac.py
import os, zipfile
aqui = os.path.dirname(os.path.abspath(__file__))
os.makedirs(os.path.join(aqui, 'salida'), exist_ok=True)
datos = open(os.path.join(aqui, 'Instalar-Panel.command'), 'rb').read().replace(b'\r\n', b'\n')
with zipfile.ZipFile(os.path.join(aqui, 'salida', 'Panel-Mac.zip'), 'w', zipfile.ZIP_DEFLATED) as z:
    info = zipfile.ZipInfo('Instalar Panel.command', date_time=(2026, 12, 30, 12, 0, 0))
    info.create_system = 3  # Unix, para que se respeten los permisos
    info.external_attr = (0o100755 << 16)
    info.compress_type = zipfile.ZIP_DEFLATED
    z.writestr(info, datos)
print('Hecho:', os.path.join(aqui, 'salida', 'Panel-Mac.zip'))
