// Todo lo que se lee en la página se cambia aquí.
const REGALO = {
  para: "Wendy",
  de: "",     // tu firma. Vacío = no aparece firma

  // Cada esfera: una línea de código y lo que significa
  esferas: [
    { codigo: 'if (wendy.sonrie) noche.iluminar();',
      texto: "Cuando sonríes, hasta la luna sale sobrando." },
    { codigo: 'mensajes.sort(wendyPrimero);',
      texto: "Llega un mensaje tuyo y el resto del mundo puede esperar." },
    { codigo: 'luna.alSalir(() => pensarEnTi());',
      texto: "Cada vez que veo la luna, me acuerdo de ti." },
    { codigo: 'try { noPensarla(); } catch { }',
      texto: "Intenté no pensar en ti. Duré tres segundos." },
    { codigo: 'meGustas = Infinity;',
      texto: "Me gustas muchísimo, Wendy. De aquí a la luna, sin boleto de regreso." },
  ],

  // Sale si toca la luna
  secreto: "Encontraste la luna. Ahora es tuya.",

  carta: "Sé que te gusta la luna. No te la puedo bajar, pero te hice un lugar donde siempre te espera. Vuelve cuando quieras: cada día te dirá algo distinto.",

  // Uno por día, en orden, y vuelve a empezar
  diarios: [
    "Hoy también me acordé de ti.",
    "Si hoy ves la luna, piensa que yo también la estoy viendo.",
    "Ojalá hoy algo te haga reír de verdad.",
    "Hasta la luna tiene días en que no brilla completa. Descansa.",
    "Tu risa sigue siendo mi notificación favorita.",
    "Lo que hoy te preocupa se va a acomodar.",
    "Pon tu canción favorita. Yo espero.",
    "Hay gente que hace los días más fáciles. Tú eres de esa gente.",
    "Tengo ganas de verte y platicar sin mirar la hora.",
    "La luna mueve el mar. Tú me mueves el día entero.",
    "Te busqué un defecto. Cero resultados.",
    "Si estás leyendo esto, ya me alegraste el día.",
    "Sal un momento y mira el cielo. Luego me cuentas.",
    "Alguien piensa bonito de ti ahora mismo. Soy yo."
  ]
};