import { ControlHierarchy, IpercRow } from '../types/iperc';
import { FINAL_ROW_CORRECTIONS } from './finalCorrections';

type Review = Pick<IpercRow, 'riesgo' | 'consecuencia' | 'medidaControlPropuesta'> &
  Partial<Pick<IpercRow, 'proceso' | 'actividad' | 'peligro' | 'tipoPeligro' | 'controles'>>;

const A: ControlHierarchy = { eliminacion: false, sustitucion: false, ingenieria: false, administrativos: true, epp: false };
const I: ControlHierarchy = { ...A, ingenieria: true };
const E: ControlHierarchy = { ...A, epp: true };
const IE: ControlHierarchy = { ...I, epp: true };
const S: ControlHierarchy = { ...A, sustitucion: true };

// Revisión individual de los 44 ejemplos. Los puntajes iniciales proceden de los datos
// anteriores y requieren cotejo; ninguna reducción residual se presume implementada.
export const ROW_REVIEWS: Record<string, Review> = {
  'q-01': { proceso: 'Ingreso y verificación del laboratorio', riesgo: 'Resbalón o tropiezo al ingresar al laboratorio', consecuencia: 'Contusión, esguince o fractura por caída', medidaControlPropuesta: 'Retirar obstáculos, secar derrames y mantener rutas de circulación despejadas y señalizadas.', controles: A },
  'q-02': { peligro: 'Polvo suspendido durante el barrido', riesgo: 'Inhalación de material particulado', consecuencia: 'Irritación respiratoria o ocular', medidaControlPropuesta: 'Evitar el barrido en seco; realizar limpieza húmeda y evaluar protección respiratoria adecuada al material.', controles: E },
  'q-03': { proceso: 'Gestión de residuos de laboratorio', riesgo: 'Sobreesfuerzo al levantar o trasladar residuos', consecuencia: 'Dolor lumbar o lesión musculoesquelética', medidaControlPropuesta: 'Reducir el peso por carga, usar ayuda mecánica cuando corresponda y capacitar en manipulación manual.', controles: I },
  'q-04': { proceso: 'Verificación de equipos de laboratorio', peligro: 'Cableado o equipo eléctrico deteriorado o energizado', riesgo: 'Contacto eléctrico durante la verificación', consecuencia: 'Quemadura, lesión eléctrica o electrocución', medidaControlPropuesta: 'Retirar de servicio el equipo defectuoso; solicitar revisión por personal autorizado y verificar puesta a tierra y protección eléctrica.', controles: I },
  'q-05': { proceso: 'Verificación de equipos de laboratorio', peligro: 'Utensilios de vidrio o bordes cortantes', riesgo: 'Corte durante la manipulación de materiales', consecuencia: 'Herida o laceración de manos', medidaControlPropuesta: 'Retirar material roto, usar contenedores adecuados y protección de manos compatible con la tarea.', controles: E },
  'q-06': { riesgo: 'Inhalación de vapores o salpicadura de reactivos durante la preparación', consecuencia: 'Irritación, quemadura química o daño respiratorio', medidaControlPropuesta: 'Evaluar sustitución del reactivo; trabajar con ventilación o campana adecuada, consultar la hoja de seguridad y usar protección química apropiada.', controles: IE },
  'q-07': { riesgo: 'Inhalación de vapores o salpicadura durante la reacción', consecuencia: 'Quemadura química o daño respiratorio', medidaControlPropuesta: 'Planificar la reacción y evaluar sustitución; usar contención y extracción adecuadas, procedimiento escrito y EPP según la hoja de seguridad.', controles: IE },
  'q-08': { riesgo: 'Contacto con superficie caliente', consecuencia: 'Quemadura térmica', medidaControlPropuesta: 'Aislar o señalizar superficies calientes, permitir enfriamiento y usar guantes térmicos adecuados al equipo.', controles: IE },
  'q-09': { riesgo: 'Salpicadura, derrame o inhalación durante el almacenamiento', consecuencia: 'Irritación, quemadura química o intoxicación', medidaControlPropuesta: 'Segregar sustancias incompatibles, disponer de contención secundaria y respuesta a derrames; usar EPP según la hoja de seguridad.', controles: IE },
  'q-10': { riesgo: 'Salpicadura durante la eliminación de restos de soluciones', consecuencia: 'Irritación o quemadura química', medidaControlPropuesta: 'Segregar residuos según compatibilidad, usar recipientes identificados y protección química apropiada; no verter sin procedimiento autorizado.', controles: IE },
  'q-11': { riesgo: 'Exposición visual a iluminación inadecuada', consecuencia: 'Fatiga visual o cefalea', medidaControlPropuesta: 'Evaluar la iluminación del puesto y corregirla cuando corresponda; organizar pausas visuales.', controles: I },
  'q-12': { riesgo: 'Contacto o salpicadura durante la segregación de residuos químicos', consecuencia: 'Irritación, quemadura química o intoxicación', medidaControlPropuesta: 'Identificar y segregar residuos compatibles, usar contenedores adecuados y EPP según el residuo; capacitar al personal.', controles: IE },

  'c-01': { proceso: 'Uso del laboratorio de cómputo', riesgo: 'Choque o atrapamiento al circular entre muebles', consecuencia: 'Contusión o lesión por golpe', medidaControlPropuesta: 'Reorganizar el mobiliario y mantener rutas de circulación libres; verificar el espacio disponible.', controles: I },
  'c-02': { proceso: 'Uso del laboratorio de cómputo', riesgo: 'Exposición a ventilación insuficiente', consecuencia: 'Disconfort térmico o malestar respiratorio', medidaControlPropuesta: 'Evaluar ventilación y aforo; corregir la ventilación natural o mecánica según el resultado.', controles: I },
  'c-03': { proceso: 'Uso del laboratorio de cómputo', peligro: 'Ruido durante las prácticas', riesgo: 'Exposición a ruido que interfiere con la concentración', consecuencia: 'Fatiga o dificultad de concentración', medidaControlPropuesta: 'Identificar la fuente de ruido y reducirla; establecer reglas de uso del ambiente.', controles: A },
  'c-04': { proceso: 'Uso del laboratorio de cómputo', riesgo: 'Resbalón o caída al transitar sobre piso liso', consecuencia: 'Golpe, esguince o fractura', medidaControlPropuesta: 'Evaluar tratamiento antideslizante del piso, mantenerlo seco y señalizar derrames; recomendar calzado apropiado.', controles: I },
  'c-05': { proceso: 'Uso de equipos de cómputo', riesgo: 'Contacto eléctrico con tomacorriente defectuoso', consecuencia: 'Quemadura o lesión eléctrica', medidaControlPropuesta: 'Retirar de servicio el punto defectuoso y solicitar reparación y verificación por personal autorizado.', controles: I },
  'c-06': { proceso: 'Uso de equipos de cómputo', riesgo: 'Contacto eléctrico o tropiezo con cables expuestos', consecuencia: 'Quemadura eléctrica o lesión por caída', medidaControlPropuesta: 'Retirar cables dañados de servicio, canalizar los cables y verificar la instalación por personal autorizado.', controles: I },
  'c-07': { proceso: 'Uso del laboratorio de cómputo', peligro: 'Mobiliario de trabajo inadecuado', riesgo: 'Postura forzada durante las prácticas', consecuencia: 'Dolor o trastorno musculoesquelético', medidaControlPropuesta: 'Ajustar o sustituir mobiliario según evaluación ergonómica del puesto y orientar sobre postura.', controles: S },
  'c-08': { proceso: 'Uso del laboratorio de cómputo', peligro: 'Uso prolongado de pantalla', tipoPeligro: 'Ergonómico', riesgo: 'Exposición visual y postura mantenida frente al monitor', consecuencia: 'Fatiga visual o molestias cervicales', medidaControlPropuesta: 'Ajustar altura y distancia del monitor, controlar reflejos y programar pausas visuales.', controles: I },

  'com-01': { riesgo: 'Sobreesfuerzo al descargar o estibar insumos', consecuencia: 'Dolor lumbar o lesión musculoesquelética', medidaControlPropuesta: 'Evaluar peso y frecuencia de cargas; usar carros o ayuda mecánica y organizar la estiba y capacitación.', controles: I },
  'com-02': { peligro: 'Baja temperatura en cámara fría', riesgo: 'Exposición prolongada al frío', consecuencia: 'Malestar o lesión asociada al frío', medidaControlPropuesta: 'Evaluar la exposición y limitarla según el resultado; comprobar medios de salida y usar ropa térmica adecuada.', controles: IE },
  'com-03': { riesgo: 'Corte al manipular cuchillos o rebanadoras', consecuencia: 'Herida, laceración o amputación', medidaControlPropuesta: 'Usar equipos con guardas y superficie estable; establecer técnica segura y protección anticorte compatible con alimentos.', controles: IE },
  'com-04': { peligro: 'Equipo eléctrico deteriorado en zona húmeda', riesgo: 'Contacto eléctrico al operar o limpiar equipos', consecuencia: 'Quemadura grave o electrocución', medidaControlPropuesta: 'Retirar equipos defectuosos; verificar protección diferencial, puesta a tierra y limpieza con el equipo desconectado por personal autorizado.', controles: I },
  'com-05': { peligro: 'Gas combustible y fuentes de ignición en cocina', riesgo: 'Fuga de GLP con incendio o explosión', consecuencia: 'Quemaduras graves, intoxicación o muerte', medidaControlPropuesta: 'Verificar instalación, ventilación, detección y corte de gas con personal competente; mantener plan de emergencia y extintores adecuados al riesgo.', controles: I },
  'com-06': { riesgo: 'Contacto o salpicadura de aceite, vapor o superficies calientes', consecuencia: 'Quemadura térmica grave', medidaControlPropuesta: 'Usar tapas y asas aislantes, organizar la manipulación segura y emplear protección térmica apropiada.', controles: IE },
  'com-07': { peligro: 'Calor y ventilación insuficiente en cocina', riesgo: 'Exposición prolongada al calor', consecuencia: 'Deshidratación o enfermedad por calor', medidaControlPropuesta: 'Evaluar la exposición térmica; mejorar extracción y ventilación, facilitar hidratación y organizar pausas.', controles: I },
  'com-08': { riesgo: 'Resbalón durante el traslado y servido', consecuencia: 'Golpe, fractura o quemadura por derrame', medidaControlPropuesta: 'Mantener pisos limpios y secos, corregir superficies deslizantes y usar calzado antideslizante apropiado.', controles: IE },
  'com-09': { peligro: 'Alta demanda de atención en horas de servido', riesgo: 'Sobrecarga sostenida del personal', consecuencia: 'Estrés laboral o fatiga mental', tipoPeligro: 'Psicosocial', medidaControlPropuesta: 'Organizar turnos y carga de atención, facilitar pausas y ajustar dotación según demanda real.', controles: A },
  'com-10': { actividad: 'Manipulación de alimentos y superficies de servido', peligro: 'Superficies o alimentos potencialmente contaminados', riesgo: 'Contacto del personal con agentes biológicos', consecuencia: 'Infección o enfermedad gastrointestinal del trabajador', medidaControlPropuesta: 'Mantener higiene de manos y superficies, procedimientos seguros y capacitación del personal; tratar la inocuidad para comensales en un control alimentario separado.', controles: A },
  'com-11': { riesgo: 'Contacto o inhalación de desinfectantes durante la limpieza', consecuencia: 'Irritación, dermatitis o quemadura química', medidaControlPropuesta: 'Seleccionar productos menos peligrosos que cumplan la desinfección requerida; evitar mezclas incompatibles y usar EPP según la ficha de seguridad.', controles: { ...S, epp: true } },
  'com-12': { riesgo: 'Movimientos repetitivos y postura inclinada al lavar menaje', consecuencia: 'Dolor o trastorno musculoesquelético', medidaControlPropuesta: 'Ajustar altura del puesto y organización del trabajo; alternar tareas y realizar pausas.', controles: I },
  'com-13': { peligro: 'Residuos orgánicos en descomposición', riesgo: 'Contacto con residuos durante su retiro', consecuencia: 'Infección o irritación de piel', medidaControlPropuesta: 'Segregar residuos en contenedores cerrados, establecer limpieza y retiro seguros y usar protección adecuada.', controles: IE },
  'com-14': { peligro: 'Ruta de evacuación obstruida o sin señalización', riesgo: 'Demora o caída durante una evacuación', consecuencia: 'Lesiones graves por atrapamiento o caída', medidaControlPropuesta: 'Mantener rutas y salidas despejadas, comprobar señalización y alumbrado de emergencia y practicar el plan de evacuación.', controles: I },

  'gym-01': { riesgo: 'Sobreesfuerzo durante el levantamiento de pesas', consecuencia: 'Distensión, desgarro o lesión lumbar', medidaControlPropuesta: 'Ajustar cargas a la capacidad y técnica de cada usuario; mantener supervisión y equipos seguros. No asumir que cinturón o guantes eliminan el riesgo.', controles: A },
  'gym-02': { riesgo: 'Atrapamiento o golpe por partes móviles de máquinas', consecuencia: 'Contusión, laceración o lesión de manos', medidaControlPropuesta: 'Retirar de servicio máquinas defectuosas, instalar guardas adecuadas y realizar mantenimiento e instrucción de uso.', controles: I },
  'gym-03': { riesgo: 'Tropiezo con equipos fuera de lugar', consecuencia: 'Contusión, esguince o fractura', medidaControlPropuesta: 'Proveer almacenamiento estable y mantener pasillos despejados mediante reglas de orden y supervisión.', controles: I },
  'gym-04': { riesgo: 'Contacto eléctrico con cable o tomacorriente defectuoso', consecuencia: 'Quemadura grave o electrocución', medidaControlPropuesta: 'Retirar equipos defectuosos de servicio; solicitar reparación, canalización y verificación eléctrica por personal autorizado.', controles: I },
  'gym-05': { riesgo: 'Caída o vuelco de equipo durante mantenimiento o uso', consecuencia: 'Aplastamiento o lesión grave', medidaControlPropuesta: 'Inmovilizar y retirar de servicio equipos inestables; reparar, anclar y comprobar antes de reabrirlos al uso.', controles: I },
  'gym-06': { proceso: 'Uso de instalaciones del gimnasio', riesgo: 'Impacto contra vidrio o proyección de fragmentos', consecuencia: 'Corte profundo o lesión por impacto', medidaControlPropuesta: 'Evaluar resistencia y protección de vidrios y espejos; instalar barrera o lámina apropiada donde corresponda.', controles: I },
  'gym-07': { peligro: 'Contacto con agentes biológicos en superficies compartidas', riesgo: 'Contacto con superficies potencialmente contaminadas', consecuencia: 'Infección cutánea', medidaControlPropuesta: 'Establecer limpieza y desinfección según uso, higiene de manos y EPP apropiado para quien limpia.', controles: E },
  'gym-08': { peligro: 'Ventilación o iluminación inadecuada en sala', riesgo: 'Exposición a ambiente con ventilación o luz insuficiente', consecuencia: 'Disconfort térmico o fatiga visual', medidaControlPropuesta: 'Evaluar ventilación e iluminación y corregirlas según resultados; organizar pausas del personal.', controles: I },
  'gym-09': { peligro: 'Ruta de evacuación estrecha u obstruida', riesgo: 'Demora o caída durante evacuación', consecuencia: 'Lesión grave por atrapamiento o caída', medidaControlPropuesta: 'Mantener rutas libres, verificar señalización y alumbrado de emergencia y practicar procedimientos de evacuación.', controles: I },
  'gym-10': { riesgo: 'Sobrecarga de trabajo al supervisar usuarios', consecuencia: 'Estrés o fatiga mental del personal', medidaControlPropuesta: 'Distribuir tareas y horarios según aforo real, establecer pausas y definir apoyo en horas de mayor demanda.', controles: A },
};

export function reviewSeedRow(row: IpercRow): IpercRow {
  const review = ROW_REVIEWS[row.id];
  if (!review) throw new Error(`Falta revisión IPERC: ${row.id}`);
  const final = FINAL_ROW_CORRECTIONS[row.id];
  if (!final) throw new Error(`Falta corrección final IPERC: ${row.id}`);
  const { severidadOrientativa, ...fields } = final;
  return {
    ...row,
    ...review,
    ...fields,
    responsable: row.id.startsWith('q-') ? 'Responsable del laboratorio de Química II y SST (propuesto; por confirmar)' : row.id.startsWith('c-') ? 'Responsable del laboratorio de Cómputo y SST (propuesto; por confirmar)' : row.id.startsWith('com-') ? 'Responsable del Comedor y SST (propuesto; por confirmar)' : 'Responsable del Gimnasio y SST (propuesto; por confirmar)',
    evaluacionActual: { ...row.evaluacionActual, severidad: severidadOrientativa },
    controlesExistentes: { eliminacion: false, sustitucion: false, ingenieria: false, administrativos: false, epp: false },
    controlesImplementados: { eliminacion: false, sustitucion: false, ingenieria: false, administrativos: false, epp: false },
    controlesVerificados: { eliminacion: false, sustitucion: false, ingenieria: false, administrativos: false, epp: false },
    evaluacionResidual: { ...row.evaluacionActual, severidad: severidadOrientativa },
    residualEvaluado: false,
    residualVerificado: false,
    justificacionActual: 'A–D ilustrativos no validados; severidad orientativa para la consecuencia descrita. Pendiente de evaluación del área.',
    justificacionResidual: '',
  };
}
