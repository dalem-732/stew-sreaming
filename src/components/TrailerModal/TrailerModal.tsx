import { Modal } from '@/components/Modal/Modal';
import { getYouTubeEmbedUrl } from '@/utils/youtube';
import styles from './TrailerModal.module.css';

interface TrailerModalProps {
  isOpen: boolean;
  onClose: () => void;
  youtubeId: string | undefined;
  title?: string;
}

export function TrailerModal({ isOpen, onClose, youtubeId, title }: TrailerModalProps) {
  const embedUrl = getYouTubeEmbedUrl(youtubeId);
  if (!embedUrl) return null;

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title || 'Трейлер'}>
      <div className={styles.wrapper}>
        <iframe
          src={embedUrl}
          title="Трейлер"
          className={styles.iframe}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          referrerPolicy="strict-origin-when-cross-origin"
          allowFullScreen
        />
      </div>
    </Modal>
  );
}
