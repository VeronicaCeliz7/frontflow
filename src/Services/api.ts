import axios from 'axios';
import { useAuth } from '@clerk/clerk-react';

const API_URL = `${(import.meta.env.VITE_API_URL || 'http://localhost:3001').replace(/\/+$/, '')}/api`;

const apiClient = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

function buildAuthHeaders(token: string | null) {
  return token ? { Authorization: `Bearer ${token}` } : {};
}

// ============ SINCRONIZACIÓN DE USUARIO ============

// Obtener el token de Clerk y sincronizar usuario con MongoDB
export const syncUserWithBackend = async (user: any) => {
  try {
    const token = await user.getToken();

    const response = await apiClient.get('/users/profile', {
      headers: buildAuthHeaders(token),
    });

    console.log('✅ Usuario sincronizado con MongoDB:', response.data);
    return response.data;
  } catch (error) {
    console.error('❌ Error al sincronizar usuario:', error);
    throw error;
  }
};

// ============ REPORTES API ============

export interface CreateReporteDto {
  titulo: string;
  columna_unica: string;
  direccion: string;
  latitud: number;
  longitud: number;
  observaciones?: string;
  fecha_hora: Date;
  archivo_url?: string;
  archivo_public_id?: string;
  archivo_tipo?: 'image' | 'video';
}

export interface Reporte {
  _id: string;
  usuarioId: string;
  usuarioEmail: string;
  titulo: string;
  columna_unica: string;
  direccion: string;
  latitud: number;
  longitud: number;
  observaciones?: string;
  archivo_url?: string;
  archivo_public_id?: string;
  archivo_tipo?: 'image' | 'video';
  categoria_asignada_por_ia?: string;
  ia_procesado: boolean;
  estado:
    | 'reportado'
    | 'validacion_inicial'
    | 'aceptado'
    | 'asignado'
    | 'en_proceso'
    | 'resuelto'
    | 'verificado'
    | 'cerrado'
    | 'rechazado'
    | 'duplicado'
    | 'informacion_insuficiente'
    | 'fuera_de_jurisdiccion'
    | 'pendiente';
  fecha_hora: Date;
  createdAt: Date;
  updatedAt: Date;
}

// Hook personalizado para reportes
export const useReporteApi = () => {
  const { getToken } = useAuth();

  const crearReporte = async (data: CreateReporteDto): Promise<Reporte> => {
    const token = await getToken();

    const response = await apiClient.post('/reportes', data, {
      headers: buildAuthHeaders(token),
    });

    if (!response.data?.success) {
      throw new Error(response.data?.error || 'No se pudo crear el reporte');
    }

    return response.data.data;
  };

  const obtenerMisReportes = async (): Promise<Reporte[]> => {
    const token = await getToken();

    const response = await apiClient.get('/reportes/mis-reportes', {
      headers: buildAuthHeaders(token),
    });

    return Array.isArray(response.data?.data) ? response.data.data : [];
  };

  const obtenerTodosReportes = async (): Promise<Reporte[]> => {
    const response = await apiClient.get('/reportes');
    return Array.isArray(response.data?.data) ? response.data.data : [];
  };

  return {
    crearReporte,
    obtenerMisReportes,
    obtenerTodosReportes,
  };
};