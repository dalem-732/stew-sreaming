import styles from './Footer.module.css';

import vkIcon from './social/vk.png';
import okIcon from './social/ok.png';
import telegramIcon from './social/telegram.png';
import youtubeIcon from './social/youtube.png';

export function Footer() {
  return (
    <footer className={styles.footer} aria-label="Социальные сети">
      <a className={styles.iconLink} href="https://vk.com" target="_blank" rel="noreferrer" aria-label="VK">
        <img className={styles.iconImg} src={vkIcon} alt="VK" />
      </a>
      <a
        className={styles.iconLink}
        href="https://ok.ru"
        target="_blank"
        rel="noreferrer"
        aria-label="Одноклассники"
      >
        <img className={styles.iconImg} src={okIcon} alt="OK" />
      </a>
      <a
        className={styles.iconLink}
        href="https://t.me"
        target="_blank"
        rel="noreferrer"
        aria-label="Telegram"
      >
        <img className={styles.iconImg} src={telegramIcon} alt="Telegram" />
      </a>
      <a
        className={styles.iconLink}
        href="https://youtube.com"
        target="_blank"
        rel="noreferrer"
        aria-label="YouTube"
      >
        <img className={styles.iconImg} src={youtubeIcon} alt="YouTube" />
      </a>
    </footer>
  );
}

