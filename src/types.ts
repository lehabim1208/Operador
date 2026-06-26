/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface OperatorRegistry {
  usuarioDia: string;
  turno: "Inicio" | "Fin" | "";
  nombreOperador: string;
  estado: string;
  formatoNegocio: string;
  tienda: string;
  tipoUnidad: string;
  horario: string; // Apertura, Intermedio, Cierre
}

export interface GeolocationData {
  latitude: number | null;
  longitude: number | null;
  address: string;
  error: string | null;
  loading: boolean;
}

export const ESTADOS_MEXICO = [
  "Aguascalientes",
  "Baja California",
  "Baja California Sur",
  "Campeche",
  "Chiapas",
  "Chihuahua",
  "Coahuila",
  "Colima",
  "Ciudad de México",
  "Durango",
  "Guanajuato",
  "Guerrero",
  "Hidalgo",
  "Jalisco",
  "Estado de México",
  "Michoacán",
  "Morelos",
  "Nayarit",
  "Nuevo León",
  "Oaxaca",
  "Puebla",
  "Querétaro",
  "Quintana Roo",
  "San Luis Potosí",
  "Sinaloa",
  "Sonora",
  "Tabasco",
  "Tamaulipas",
  "Tlaxcala",
  "Veracruz",
  "Yucatán",
  "Zacatecas"
];

export const FORMATOS_NEGOCIO = [
  "Walmart",
  "Walmart Express",
  "Sam's",
  "Bodega Aurrerá"
];

export const TIENDAS_POR_FORMATO: Record<string, string[]> = {
  "Walmart": [
    "3893 Xalapa",
    "4024 Coatzacoalcos",
    "2218 Tuxpan",
    "4122 Playa Norte",
    "4120 Poza Rica",
    "3241 Plaza Del Valle",
    "3909 Cordoba",
    "2463 Veracruz",
    "2839 Xalapa Arco Sur"
  ],
  "Walmart Express": [
    "2805 Conchal",
    "2052 Xalapa"
  ],
  "Sam's": [
    "4862 Córdoba",
    "4878 Xalapa",
    "4938 Poza Rica",
    "6209 Playa Norte",
    "6218 Tuxpan",
    "8122 Veracruz",
    "6274 Coatzacoalcos"
  ],
  "Bodega Aurrerá": [
    "3666 Casa Blanca"
  ]
};

export const TIPOS_UNIDAD = [
  "Kangoo",
  "Sedan",
  "Hatchback",
  "Sedan spot",
  "Moto",
  "Sedán eléctrico",
  "Van",
  "1.5 Ton",
  "2 Ton",
  "Spot"
];

export const HORARIOS = [
  "Apertura",
  "Intermedio",
  "Cierre"
];
