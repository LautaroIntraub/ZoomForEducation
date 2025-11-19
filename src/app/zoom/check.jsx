'use client';
import { useEffect, useState } from 'react';

export default function Check({ onJoin }) {
    const [devicesReady, setDevicesReady] = useState(false);
    const [checking, setChecking] = useState(true);
    const [errorMsg, setErrorMsg] = useState('');

    useEffect(() => {
        //Solicita permisos de cámara y micrófono
        navigator.mediaDevices.getUserMedia({ video: true, audio: true })
            .then(stream => {
                stream.getTracks().forEach(t => t.stop());
                setDevicesReady(true);
                setErrorMsg('');
            })
            .catch(err => {
                console.error('Error al obtener medios:', err);
                if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
                    setErrorMsg('Debes permitir acceso a cámara y micrófono para ingresar.');
                } else if (err.name === 'NotFoundError' || err.name === 'DevicesNotFoundError') {
                    setErrorMsg('No se encontró cámara o micrófono. Conecta ambos dispositivos antes de unirte.');
                } else {
                    setErrorMsg('No se pudo acceder a la cámara/micrófono: ' + err.message);
                }
                setDevicesReady(false);
            })
            .finally(() => setChecking(false));
    }, []);

    return (
        <div style={{
            display: 'grid',
            gap: 12,
            justifyContent: 'center',
            textAlign: 'center',
            marginTop: 40
        }}>
            {checking && <p>🔍 Verificando cámara y micrófono...</p>}
            {!checking && errorMsg && <p style={{ color: 'red', fontWeight: 500 }}>{errorMsg}</p>}

            <button
                disabled={!devicesReady}
                onClick={onJoin}
                style={{
                    padding: '10px 20px',
                    background: devicesReady ? '#0b74ff' : '#999',
                    color: 'white',
                    border: 'none',
                    borderRadius: 6,
                    fontSize: '1rem',
                    cursor: devicesReady ? 'pointer' : 'not-allowed',
                    transition: 'background 0.3s'
                }}
            >
                Unirme a la reunión
            </button>

            {!checking && !devicesReady && (
                <small style={{ color: '#666' }}>
                    Otorga permisos o conecta dispositivos y recarga la página para volver a intentar.
                </small>
            )}
        </div>
    );
}
