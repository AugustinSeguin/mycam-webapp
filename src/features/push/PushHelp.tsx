/** Textes d'aide partagés par l'accueil et « Mon compte ». */

export function IosInstallSteps() {
  return (
    <p>
      Sur iPhone et iPad, les notifications ne fonctionnent qu'avec l'application installée : touchez{" "}
      <strong>Partager</strong>, puis <strong>Sur l'écran d'accueil</strong>, et ouvrez MyCam depuis sa nouvelle icône.
    </p>
  );
}

export function DeniedHelp() {
  return (
    <p>
      Les notifications sont bloquées pour MyCam sur cet appareil. Pour les autoriser : réglages du navigateur (ou du
      téléphone), rubrique <strong>Notifications</strong>, puis MyCam.
    </p>
  );
}
