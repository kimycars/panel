#!/bin/sh
# Instalador del panel para Mac: doble clic y se abre en Terminal.
# Descarga y ejecuta el instalador de kimycars.com (el mismo que en Linux).
clear
curl -fsSL https://www.kimycars.com/panel/instalar.sh | sh
echo
printf 'Pulsa Enter para cerrar esta ventana / Press Enter to close this window. '
read x
