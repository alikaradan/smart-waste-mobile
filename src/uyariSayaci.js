import { useEffect, useState } from "react";

let sayi = 0;
const dinleyiciler = new Set();

export function uyariSayisiniYaz(sonraki) {
  sayi = sonraki;
  dinleyiciler.forEach((fn) => fn(sayi));
}

export function useUyariSayisi() {
  const [deger, setDeger] = useState(sayi);

  useEffect(() => {
    dinleyiciler.add(setDeger);
    setDeger(sayi);
    return () => dinleyiciler.delete(setDeger);
  }, []);

  return deger;
}
