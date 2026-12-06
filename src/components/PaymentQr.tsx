import QRCode from 'qrcode';
import { useEffect, useState } from 'react';

const PaymentQr: React.FC<{ value: string }> = ({ value }) => {
  const [dataUrl, setDataUrl] = useState('');

  useEffect(() => {
    let cancelled = false;
    void QRCode.toDataURL(value, { width: 280, margin: 2 }).then((url) => {
      if (!cancelled) {
        setDataUrl(url);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [value]);

  return dataUrl ? <img src={dataUrl} alt="QR platba" width={280} height={280} /> : null;
};

export default PaymentQr;
