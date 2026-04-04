import { Modal } from '@/components/Modal/Modal';
import styles from './TrailerModal.module.css';

interface TrailerModalProps {
  isOpen: boolean;
  onClose: () => void;
  youtubeId: string | undefined;
  title?: string;
}

export function TrailerModal({ isOpen, onClose, youtubeId, title }: TrailerModalProps) {
  const embedUrl = youtubeId
    ? `https://www.youtube.com/embed/${youtubeId}?autoplay=1`
    : null;

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title || 'Трейлер'}>
      <div className={styles.wrapper}>
        {embedUrl ? (
          <iframe
            src={embedUrl}
            title="Трейлер"
            className={styles.iframe}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        ) : (
          <p className={styles.noTrailer}>Трейлер недоступен</p>
        )}
      </div>
    </Modal>
  );
}
