/* Hook for the short captions drawn inside the first aid animations. */
import { useFirstAidText } from './index';

export const useArt = () => useFirstAidText().art;
