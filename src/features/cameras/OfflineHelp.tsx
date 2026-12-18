import { Icon } from "@/shared/ui/Icon";
import styles from "./OfflineHelp.module.css";

/** Que faire quand une caméra est hors ligne : dans l'ordre des causes les plus fréquentes. */
export function OfflineHelp() {
  return (
    <section className={styles.help} aria-labelledby="offline-help-title">
      <h2 id="offline-help-title" className={styles.title}>
        <Icon name="wifi" size={20} />
        Remettre la caméra en ligne
      </h2>
      <ol className={styles.steps}>
        <li>
          <strong>Vérifiez qu'elle est branchée</strong> et que votre box fonctionne. Après une coupure de courant, elle
          se reconnecte toute seule dans les minutes qui suivent.
        </li>
        <li>
          <strong>Nouvelle box, ou Wi-Fi modifié ?</strong> Débranchez la caméra, rebranchez-la, puis appuyez sur le
          bouton WPS de votre box dans les 2 minutes, pendant que sa petite LED rouge clignote.
        </li>
        <li>
          <strong>Box sans bouton WPS ?</strong> Deux minutes après le branchement, scannez le QR code « Wi-Fi » de
          l'étiquette de la caméra et choisissez votre box.
        </li>
      </ol>
    </section>
  );
}
