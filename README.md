# Fellas Party

Juego web de feria nocturna para una pantalla y entre dos y seis celulares. Cada torneo tiene ocho rondas. El catálogo incluye veinte minijuegos y dieciséis personajes originales en 3D.

## Jugar por internet

[Desplegar Fellas Party en Render](https://render.com/deploy?repo=https://github.com/EdgarCorzo777/FellasParty). Inicia sesión, autoriza el acceso al repositorio si Render lo solicita y confirma la creación del servicio gratuito.

Cuando el servicio esté activo, abre su dirección HTTPS en la pantalla principal y pulsa **Crear sala**. Cada jugador puede escanear el QR o abrir `/join` en ese mismo dominio e ingresar el código. Los celulares pueden usar datos móviles o cualquier red Wi-Fi. Un reinicio del servicio cierra las salas activas.

## Jugar en casa

Se necesita Node.js 20.19 o posterior y npm en el computador anfitrión.

```sh
npm ci
npm run build
npm start
```

Abre **http://localhost:3000** en el computador, conecta el televisor si lo deseas y pulsa **Crear sala**. Conecta los celulares a la misma red Wi-Fi y escanea el QR. También puedes abrir la dirección que aparece debajo del QR, escribir el código de cinco dígitos y elegir un apodo. Tras seleccionar sus personajes, todos deben tocar **Estoy listo**. La pantalla principal queda libre para mostrar el escenario.

Si el computador tiene varias interfaces de red, abre la pantalla principal desde su dirección IP de Wi-Fi, por ejemplo `http://192.168.1.20:3000`. El QR usará esa dirección. El servidor debe ser accesible desde los celulares en el puerto elegido. La variable `PORT` permite cambiar el puerto. Para alojarlo detrás de un proxy, reenvía tanto HTTP como las conexiones WebSocket de Socket.IO al mismo proceso.

## Mandos, imagen y sonido

Al pulsar **Entrar** el celular solicita pantalla completa si su navegador lo permite. **Ampliar mando** permite volver a solicitarla. El mando se adapta en vertical y horizontal. En el encabezado se muestra el tiempo de ida y vuelta al servidor en milisegundos.

La pantalla principal usa WebGL para las veinte arenas y muestra una vista 2D en equipos sin WebGL. La música de cada ronda sale por la pantalla principal y se puede silenciar desde el encabezado.

## El torneo

Los grupos de cuatro o seis personas juegan dos rondas por equipos con compañeros distintos. Los demás tamaños de sala juegan ocho rondas individuales. Las pruebas se sortean sin repetirse. En cada ronda aparece una demostración y el mando cambia según la mecánica.

En las rondas individuales las posiciones reparten entre 10 y 2 puntos. Los empates comparten el promedio de sus puestos, redondeado a una décima. Cada miembro del equipo ganador suma 10 y cada rival 2. Un empate por equipos da 6 a todos. Si el torneo termina empatado, los líderes juegan una secuencia corta de señales. Si persiste la igualdad, comparten el podio.

Al recargar la misma pestaña, el jugador conserva su plaza y sus puntos. El anfitrión puede retirar una plaza desconectada desde la sala de espera. El servidor conserva las salas en memoria y elimina una sala vacía tras diez minutos. Reiniciar el servidor cierra las partidas.

## Desarrollo y pruebas

- `client/` contiene la interfaz React, la escena 3D de Three.js y el mando táctil.
- `shared/` contiene los personajes, las reglas y la simulación que también usa la demostración.
- `server/` controla las salas, procesa las acciones, determina resultados y sirve el cliente compilado.
- `npm run dev` compila e inicia el servidor. Vuelve a compilar después de editar el cliente.
- `npm test` comprueba el catálogo, los equipos y la puntuación.
- Con el servidor en ejecución, `npx playwright install chromium` y `npx playwright test tests/party.spec.ts` prueban el flujo desde el navegador. Para usar Chrome instalado, define `CHROME_BIN` con la ruta de su ejecutable. `TEST_URL` permite indicar otro servidor.

La selección de mecánicas sigue los veinte primeros resultados de Favorite Mario Party Minigame, incluido el empate del puesto 19. Los escenarios, personajes e ilustraciones de Fellas Party se dibujan para este juego. [Votación de los Mario Awards 2026](https://www.marioboards.com/threads/49148/)
