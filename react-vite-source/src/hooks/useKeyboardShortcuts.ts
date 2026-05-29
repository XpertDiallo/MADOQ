import { useEffect } from 'react';
import { useUiStore } from '../store/uiStore';

export function useKeyboardShortcuts() {
  const openTicketModal = useUiStore((state) => state.openTicketModal);
  const closeTicketModal = useUiStore((state) => state.closeTicketModal);
  const setCommandOpen = useUiStore((state) => state.setCommandOpen);
  const closeTicket = useUiStore((state) => state.closeTicket);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const modifier = event.metaKey || event.ctrlKey;
      if (modifier && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setCommandOpen(true);
      }
      if (modifier && event.key.toLowerCase() === 'n') {
        event.preventDefault();
        openTicketModal();
      }
      if (event.key === 'Escape') {
        setCommandOpen(false);
        closeTicketModal();
        closeTicket();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [closeTicket, closeTicketModal, openTicketModal, setCommandOpen]);
}
