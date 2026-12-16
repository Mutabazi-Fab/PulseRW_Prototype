/* SOS confirm: "Me / Someone else", then check the location (drag the pin). */
import { useState } from 'react';
import { BellRing, MapPin, User, Users } from 'lucide-react';
import type L from 'leaflet';
import { Marker, useMapEvents } from 'react-leaflet';
import { useSim } from '../../../store/store';
import { sendSos } from '../../../store/actions';
import { findPatient } from '../../../store/selectors';
import type { LatLng } from '../../../store/types';
import { useT } from '../../../lib/i18n';
import { areaName } from '../../../lib/geo';
import { playChime } from '../../../lib/sound';
import BaseMap from '../../../map/BaseMap';
import { personIcon } from '../../../map/icons';

function DraggablePin({ pos, onMove }: { pos: LatLng; onMove: (p: LatLng) => void }) {
  // Tapping the map also moves the pin
  useMapEvents({ click: (e) => onMove([e.latlng.lat, e.latlng.lng]) });
  return (
    <Marker
      position={pos}
      draggable
      icon={personIcon(true)}
      eventHandlers={{
        dragend: (e) => {
          const ll = (e.target as L.Marker).getLatLng();
          onMove([ll.lat, ll.lng]);
        },
      }}
    />
  );
}

export default function SosConfirm({ onClose }: { onClose: () => void }) {
  const t = useT();
  const s = useSim();
  const gps = s.patientApp.gps;
  const hasContacts = Boolean(findPatient(s, s.patientApp.patientId)?.contacts.some((c) => c.name.trim()));
  const [who, setWho] = useState<'me' | 'other' | null>(null);
  const [pos, setPos] = useState<LatLng>(gps);

  const send = () => {
    sendSos(who === 'other', pos);
    playChime();
    onClose();
  };

  if (who === null) {
    return (
      <div className="slide-up absolute inset-0 z-30 flex flex-col justify-center gap-4 bg-panel p-6">
        <p className="text-center text-2xl font-semibold text-ink">{t('requestFor')}</p>
        <button onClick={() => setWho('me')} className="h-24 rounded-xl bg-sos text-2xl font-bold text-white shadow-sm active:bg-sos-strong">
          <User className="mr-2 inline h-7 w-7 align-[-5px]" aria-hidden />
          {t('me')}
        </button>
        <button onClick={() => setWho('other')} className="h-24 rounded-xl border-4 border-sos bg-panel text-2xl font-bold text-sos active:bg-sos-soft">
          <Users className="mr-2 inline h-7 w-7 align-[-5px]" aria-hidden />
          {t('someoneElse')}
        </button>
        <button onClick={onClose} className="mt-4 h-14 text-lg font-semibold text-muted">
          {t('cancel')}
        </button>
      </div>
    );
  }

  return (
    <div className="slide-up absolute inset-0 z-30 flex flex-col bg-panel">
      <div className="px-5 pb-3 pt-4">
        <p className="text-sm font-bold text-sos">{who === 'me' ? t('me') : t('someoneElse')}</p>
        <p className="text-2xl font-semibold text-ink">{t('confirmLocation')}</p>
        <p className="text-sm text-muted">{t('dragPin')}</p>
      </div>
      <div className="relative min-h-0 flex-1">
        <BaseMap center={pos} zoom={16}>
          <DraggablePin pos={pos} onMove={setPos} />
        </BaseMap>
      </div>
      <div className="space-y-2 p-4">
        <p className="text-sm text-muted">
          <MapPin className="mr-1 inline h-4 w-4 align-[-3px] text-accent-strong" aria-hidden />
          {areaName(pos)} <span className="text-muted">· {t('simulatedGps')}</span>
        </p>
        {who === 'me' && hasContacts && (
          <p className="flex items-start gap-1.5 text-sm text-muted">
            <BellRing className="mt-0.5 h-4 w-4 shrink-0 text-accent-strong" aria-hidden />
            {t('contactsWillKnow')}
          </p>
        )}
        <button onClick={send} className="h-16 w-full rounded-lg bg-sos text-xl font-bold text-white shadow-sm active:bg-sos-strong">
          {t('sendRequest')}
        </button>
        <button onClick={() => setWho(null)} className="h-12 w-full font-semibold text-muted">
          {t('cancel')}
        </button>
      </div>
    </div>
  );
}
