export interface CiudadConfig {
  nombre: string;
  provincia: string;
  pais: string;
  centro: {
    lat: number;
    lng: number;
  };
  viewbox: string; // oeste,norte,este,sur
  zoomInicial: number;
}

export const CIUDAD_CONFIG: CiudadConfig = {
  nombre: import.meta.env.VITE_CIUDAD_NOMBRE || 'Villa María',
  provincia: import.meta.env.VITE_CIUDAD_PROVINCIA || 'Córdoba',
  pais: import.meta.env.VITE_CIUDAD_PAIS || 'Argentina',
  centro: {
    lat: Number(import.meta.env.VITE_CIUDAD_LAT) || -32.4075,
    lng: Number(import.meta.env.VITE_CIUDAD_LNG) || -63.2408,
  },
  viewbox: import.meta.env.VITE_CIUDAD_VIEWBOX || '-63.30,-32.36,-63.18,-32.46',
  zoomInicial: Number(import.meta.env.VITE_CIUDAD_ZOOM) || 14,
};