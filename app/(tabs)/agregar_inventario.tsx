import { Checkbox } from 'expo-checkbox';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SQLiteDatabase, useSQLiteContext } from 'expo-sqlite';
import { useEffect, useRef, useState } from 'react';
import { Alert, StyleSheet, Text, TextInput, View } from 'react-native';

export const validarFormato = (cadenaqr: string): string[] | null => {
  if (!cadenaqr || !cadenaqr.includes('|')) {
    Alert.alert("Error de Formato", "No cuenta con el formato correcto / no es un rollo");
    return null;
  }

  const scan = String(cadenaqr).split('|').map((s) => s.trim());

  if (scan.length !== 4) {
    Alert.alert("Error de Lectura", "El código no cuenta con las secciones necesarias");
    return null;
  }

  return scan; // [codigo/lote, kilos, referencia, item]
};

export default function PantallaScaner() {

  const [isChecked, setChecked] = useState(false);
  
  const [cadenaQr, setCadenaQr] = useState('');
  const inputRef = useRef<TextInput>(null);

  const { area, zona, pasillo, busqueda, nivel } = useLocalSearchParams<{
    area: string; zona: string; pasillo: string; busqueda: string; nivel: string;
  }>();

    
console.log('nivel = ', nivel)

  const db = useSQLiteContext();
  const router = useRouter();

  // 1. Mantener foco automático en el TextInput
  useEffect(() => {
    const timer = setTimeout(() => inputRef.current?.focus(), 100);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    // Solo inicia la cuenta si ya comenzó a recibir caracteres
    if (cadenaQr.trim().length > 0) {
      // Si pasan 600 ms sin que llegue una nueva letra es pq termino el scanner
const tiempoEspera = isChecked ? 8500 : 800;

const timerInactividad = setTimeout(() => {
      manejarEscaneo(cadenaQr);
    }, tiempoEspera);

      // Limpia el contador cada vez que entra un nuevo caracter
      return () => clearTimeout(timerInactividad);
    }
  }, [cadenaQr,isChecked ]);

  // 3. Función de procesamiento y navegación
  const manejarEscaneo = async (cadena: string) => {
    if (!cadena) return;

    try {
      // Previene ejecuciones dobles limpiando la cadena inmediatamente
      const textoAProcesar = cadena;
      setCadenaQr(''); 

      // Ejecuta el flujo en SQLite
      switch (nivel) {
    case 'procesarCadenaQR':
      await procesarCadenaQR(db, textoAProcesar, { area, zona, pasillo, busqueda });
      break;
      
    case 'procesarCadenaQRLB':
      await procesarCadenaQRLB(db, textoAProcesar, { area, zona, pasillo, busqueda });
      break;
      
    case 'procesarCadenaQRLBZP':
      await procesarCadenaQRLBZP(db, textoAProcesar, { area, zona, pasillo, busqueda });
      break;
      
    default:
      console.warn(`Nivel no reconocido: ${nivel}`);
      break;
  }

      // Regresa a la pantalla 'inventario'
      router.push({
        pathname: '/inventario',
        params: { area, zona, pasillo, busqueda, nivel },
      });
    } catch (error) {
      console.error("Error al procesar la cadena:", error);
    }
  };

  return (
    <View style={styles.container}>

<View style={styles.section}>
<Checkbox 
    style={styles.checkbox} 
    value={isChecked} 
    onValueChange={(newValue) => {
      setChecked(newValue);
      
      // Forzar pérdida y reconquista de foco para que Android aplique el cambio de showSoftInputOnFocus
      inputRef.current?.blur();
      setTimeout(() => {
        inputRef.current?.focus();
      }, 50);
    }} 
  />
        <Text style={styles.paragraph}>
          {isChecked ? "Mostrar teclado" : "Ocultar teclado"}
        </Text>
      </View>

      <Text style={styles.texto}>Escáner Activo</Text>
      
      {/* Muestra en pantalla el progreso de la lectura mientras el escáner escribe */}
      {cadenaQr.length > 0 ? (
        <Text style={styles.leyendoText}>Leyendo código: {cadenaQr}</Text>
      ) : (
        <Text style={styles.subtexto}>Apunta y escanea el código del rollo</Text>
      )}

      {/* Captura las teclas del escáner */}
      <TextInput
        ref={inputRef}
        value={cadenaQr}
        onChangeText={setCadenaQr}
        autoFocus={true}
        showSoftInputOnFocus={isChecked} //muestra o no el teclado
        style={styles.inputOculto}
        placeholder="Escanea o escribe aquí..."
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 },
  texto: { fontSize: 18, fontWeight: 'bold' },
  subtexto: { fontSize: 14, color: '#666', marginTop: 8 },
  inputOculto: { opacity: 0.01, height: 1, width: 1 },
  leyendoText: { marginTop: 12, fontSize: 14, color: '#007AFF', fontWeight: '500' },
    section: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  paragraph: {
    fontSize: 15,
  },
  checkbox: {
    margin: 8,
  },
});

//-------------qr y los 3----------------------------------------------
export const procesarCadenaQRLBZP = async (
  db: SQLiteDatabase,
  cadenaqr: string,
  contexto: { area: string; zona: string; pasillo: string; busqueda: string }
) => {
  const scan = validarFormato(cadenaqr);
  if (!scan) return;

  const [lote, kilos, referencia, item] = scan;
  const { area, zona, pasillo, busqueda } = contexto;
  const fecha = new Date().toISOString();

  try {
    // 1. OBTENER EL REGISTRO MÁS RECIENTE DE ESTE LOTE
    const registroPrevio = await db.getFirstAsync<{
      id: number;
      estatus: string;
      seccion: string;
      kilos: string;
      referencia: string;
      item: string;
      bodega: string;
      zona: string;
      pasillo: string;

    }>( //se agregan los 3
      `SELECT id, estatus, seccion, kilos, referencia, item, bodega, zona, pasillo
       FROM inventario 
       WHERE lote = ? 
       ORDER BY id DESC LIMIT 1;`,
      [lote]
    );

    // ----------------------------------------------------------------------
    // CASO A: NO EXISTE EN LA BASE DE DATOS -> Se inserta como 'nuevo' (Sección 0)
    // ----------------------------------------------------------------------
    if (!registroPrevio) {
      await db.runAsync(
        `INSERT INTO inventario (lote1, kilos1, referencia1, item1, bodega1, zona1, pasillo1, usuario, fecha, estatus, seccion)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'nuevo', '0')`,
        [lote, kilos, referencia, item, area, zona, pasillo, busqueda, fecha]
      );
      return;
    }

    const { estatus: estatusActual, seccion: seccionActual } = registroPrevio;

    // ----------------------------------------------------------------------
    // CASO B: VIENE DEL EXCEL (estatus = 'sin estatus')
    // ----------------------------------------------------------------------
    if (estatusActual === 'sin estatus') {
      const esIgual =
        registroPrevio.kilos === kilos &&
        registroPrevio.referencia === referencia &&
        registroPrevio.item === item &&
        registroPrevio.bodega === area &&
        registroPrevio.zona === zona &&
        registroPrevio.pasillo === pasillo;

      if (esIgual) {
        // Coincide exacto -> Pasa a 'verificado'
        await db.runAsync(
          `UPDATE inventario 
           SET estatus = 'verificado', lote1 = ?, kilos1 = ?, referencia1 = ?, item1 = ?, bodega1 = ?, zona1 = ?, pasillo1 = ?, usuario = ?, fecha = ?, seccion = '1'
           WHERE id = ?`,
          [lote, kilos, referencia, item, area, zona, pasillo, busqueda, fecha, registroPrevio.id]
        );
      } else {
        // No coincide exacto -> Pasa a 'actualizado' con los nuevos datos
        await db.runAsync(
          `UPDATE inventario 
           SET lote1 = ?, kilos1 = ?, referencia1 = ?, item1 = ?, bodega1 = ?, zona1 = ?, pasillo1 = ?, usuario = ?, fecha = ?, estatus = 'actualizado', seccion = '1'
           WHERE id = ?`,
          [lote, kilos, referencia, item, area, zona, pasillo, busqueda, fecha, registroPrevio.id]
        );
      }
      return; 
    }

    // ----------------------------------------------------------------------
    // CASO C: YA FUE PROCESADO ('nuevo', 'verificado', 'actualizado' o 'duplicado')
    // ----------------------------------------------------------------------
    // Evalúa si es la 2da lectura (inserta copia con seccion = '1') 
    // o si es la 3ra+ lectura (inserta como 'duplicado')
    if (seccionActual === '1') {
      // Ya tenía seccion '1' -> Insertar como DUPLICADO
      await db.runAsync(
        `INSERT INTO inventario (lote1, kilos1, referencia1, item1, bodega1, zona1, pasillo1, usuario, fecha, estatus, seccion)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'duplicado', '1')`,
        [lote, kilos, referencia, item, area, zona, pasillo, busqueda, fecha]
      );
    } else {
      // Primera re-lectura tras ser verificado/nuevo -> Insertar el segundo registro con seccion '1'
      await db.runAsync(
        `INSERT INTO inventario (lote1, kilos1, referencia1, item1, bodega1, zona1, pasillo1, usuario, fecha, estatus, seccion)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, '1')`,
        [lote, kilos, referencia, item, area, zona, pasillo, busqueda, fecha, estatusActual]
      );
    }

  } catch (error) {
    console.error("Error al ejecutar las consultas de inventario:", error);
    Alert.alert("Error SQL", "Ocurrió un problema al guardar los datos del escaneo.");
  }
};


//-------------solo qr----------------------------------------------
export const procesarCadenaQR = async (
  db: SQLiteDatabase,
  cadenaqr: string,
  contexto: { area: string; zona: string; pasillo: string; busqueda: string }
) => {
  const scan = validarFormato(cadenaqr);
  if (!scan) return;

  const [lote, kilos, referencia, item] = scan;
  const { area, zona, pasillo, busqueda } = contexto;

    const ahora = new Date();
    const anio = ahora.getFullYear();
    const mes = String(ahora.getMonth() + 1).padStart(2, '0');
    const dia = String(ahora.getDate()).padStart(2, '0');
    const horas = String(ahora.getHours()).padStart(2, '0');
    const minutos = String(ahora.getMinutes()).padStart(2, '0');
    const segundos = String(ahora.getSeconds()).padStart(2, '0');

    const fecha = `${dia}/${mes}/${anio}-${horas}:${minutos}:${segundos}`;

  try {

    const registroPrevio = await db.getFirstAsync<{
      id: number;
      estatus: string;
      seccion: string;
      kilos: string;
      referencia: string;
      item: string;
    }>(
      `SELECT id, estatus, seccion, kilos, referencia, item 
       FROM inventario 
       WHERE lote = ? 
       ORDER BY id DESC LIMIT 1;`,
      [lote]
    );

    // ----------------------------------------------------------------------
    // CASO A: NO EXISTE EN LA BASE DE DATOS -> Se inserta como 'nuevo' (Sección 0)
    // ----------------------------------------------------------------------
    if (!registroPrevio) {
      await db.runAsync(
        `INSERT INTO inventario (lote1, kilos1, referencia1, item1, bodega1, zona1, pasillo1, usuario, fecha, estatus, seccion)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'nuevo', '0')`,
        [lote, kilos, referencia, item, area, zona, pasillo, busqueda, fecha]
      );
      return;
    }

    const { estatus: estatusActual, seccion: seccionActual } = registroPrevio;

    // ----------------------------------------------------------------------
    // CASO B: VIENE DEL EXCEL (estatus = 'sin estatus')
    // ----------------------------------------------------------------------
    if (estatusActual === 'sin estatus') {
      const esIgual =
        registroPrevio.kilos === kilos &&
        registroPrevio.referencia === referencia &&
        registroPrevio.item === item;

      if (esIgual) {
        // Coincide exacto -> Pasa a 'verificado'
        await db.runAsync(
          `UPDATE inventario 
           SET estatus = 'verificado', lote1 = ?, kilos1 = ?, referencia1 = ?, item1 = ?, bodega1 = ?, zona1 = ?, pasillo1 = ?, usuario = ?, fecha = ?, seccion = '1'
           WHERE id = ?`,
          [lote, kilos, referencia, item, area, zona, pasillo, busqueda, fecha, registroPrevio.id]
        );
      } else {
        // No coincide exacto -> Pasa a 'actualizado' con los nuevos datos
        await db.runAsync(
          `UPDATE inventario 
           SET lote1 = ?, kilos1 = ?, referencia1 = ?, item1 = ?, bodega1 = ?, zona1 = ?, pasillo1 = ?, usuario = ?, fecha = ?, estatus = 'actualizado', seccion = '1'
           WHERE id = ?`,
          [lote, kilos, referencia, item, area, zona, pasillo, busqueda, fecha, registroPrevio.id]
        );
      }
      return;
    }

    // ----------------------------------------------------------------------
    // CASO C: YA FUE PROCESADO ('nuevo', 'verificado', 'actualizado' o 'duplicado')
    // ----------------------------------------------------------------------
    // Evalúa si es la 2da lectura (inserta copia con seccion = '1') 
    // o si es la 3ra+ lectura (inserta como 'duplicado')
    if (seccionActual === '1') {
      // Ya tenía seccion '1' -> Insertar como DUPLICADO
      await db.runAsync(
        `INSERT INTO inventario (lote1, kilos1, referencia1, item1, bodega1, zona1, pasillo1, usuario, fecha, estatus, seccion)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'duplicado', '1')`,
        [lote, kilos, referencia, item, area, zona, pasillo, busqueda, fecha]
      );
    } else {
      // Primera re-lectura tras ser verificado/nuevo -> Insertar el segundo registro con seccion '1'
      await db.runAsync(
        `INSERT INTO inventario (lote1, kilos1, referencia1, item1, bodega1, zona1, pasillo1, usuario, fecha, estatus, seccion)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, '1')`,
        [lote, kilos, referencia, item, area, zona, pasillo, busqueda, fecha, estatusActual]
      );
    }

  } catch (error) {
    console.error("Error al ejecutar las consultas de inventario:", error);
    Alert.alert("Error SQL", "Ocurrió un problema al guardar los datos del escaneo.");
  }
};


//-------------qr y bodega----------------------------------------------
export const procesarCadenaQRLB = async (
  db: SQLiteDatabase,
  cadenaqr: string,
  contexto: { area: string; zona: string; pasillo: string; busqueda: string }
) => {
  const scan = validarFormato(cadenaqr);
  if (!scan) return;

  const [lote, kilos, referencia, item] = scan;
  const { area, zona, pasillo, busqueda } = contexto;
  const fecha = new Date().toISOString();

  try {
    // 1. OBTENER EL REGISTRO MÁS RECIENTE DE ESTE LOTE
    const registroPrevio = await db.getFirstAsync<{
      id: number;
      estatus: string;
      seccion: string;
      kilos: string;
      referencia: string;
      item: string;
      bodega: string;

    }>( 
      `SELECT id, estatus, seccion, kilos, referencia, item, bodega
       FROM inventario 
       WHERE lote = ? 
       ORDER BY id DESC LIMIT 1;`,
      [lote]
    );

    // ----------------------------------------------------------------------
    // CASO A: NO EXISTE EN LA BASE DE DATOS -> Se inserta como 'nuevo' (Sección 0)
    // ----------------------------------------------------------------------
    if (!registroPrevio) {
      await db.runAsync(
        `INSERT INTO inventario (lote1, kilos1, referencia1, item1, bodega1, zona1, pasillo1, usuario, fecha, estatus, seccion)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'nuevo', '0')`,
        [lote, kilos, referencia, item, area, zona, pasillo, busqueda, fecha]
      );
      return;
    }

    const { estatus: estatusActual, seccion: seccionActual } = registroPrevio;

    // ----------------------------------------------------------------------
    // CASO B: VIENE DEL EXCEL (estatus = 'sin estatus')
    // ----------------------------------------------------------------------
    if (estatusActual === 'sin estatus') {
      const esIgual =
        registroPrevio.kilos === kilos &&
        registroPrevio.referencia === referencia &&
        registroPrevio.item === item &&
        registroPrevio.bodega === area;

      if (esIgual) {
        // Coincide exacto -> Pasa a 'verificado'
        await db.runAsync(
          `UPDATE inventario 
           SET estatus = 'verificado', lote1 = ?, kilos1 = ?, referencia1 = ?, item1 = ?, bodega1 = ?, zona1 = ?, pasillo1 = ?, usuario = ?, fecha = ?, seccion = '1'
           WHERE id = ?`,
          [lote, kilos, referencia, item, area, zona, pasillo, busqueda, fecha, registroPrevio.id]
        );
      } else {
        // No coincide exacto -> Pasa a 'actualizado' con los nuevos datos
        await db.runAsync(
          `UPDATE inventario 
           SET lote1 = ?, kilos1 = ?, referencia1 = ?, item1 = ?, bodega1 = ?, zona1 = ?, pasillo1 = ?, usuario = ?, fecha = ?, estatus = 'actualizado', seccion = '1'
           WHERE id = ?`,
          [lote, kilos, referencia, item, area, zona, pasillo, busqueda, fecha, registroPrevio.id]
        );
      }
      return;
    }

    // ----------------------------------------------------------------------
    // CASO C: YA FUE PROCESADO ('nuevo', 'verificado', 'actualizado' o 'duplicado')
    // ----------------------------------------------------------------------
    // Evalúa si es la 2da lectura (inserta copia con seccion = '1') 
    // o si es la 3ra+ lectura (inserta como 'duplicado')
    if (seccionActual === '1') {
      // Ya tenía seccion '1' -> Insertar como DUPLICADO
      await db.runAsync(
        `INSERT INTO inventario (lote1, kilos1, referencia1, item1, bodega1, zona1, pasillo1, usuario, fecha, estatus, seccion)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'duplicado', '1')`,
        [lote, kilos, referencia, item, area, zona, pasillo, busqueda, fecha]
      );
    } else {
      // Primera re-lectura tras ser verificado/nuevo -> Insertar el segundo registro con seccion '1'
      await db.runAsync(
        `INSERT INTO inventario (lote1, kilos1, referencia1, item1, bodega1, zona1, pasillo1, usuario, fecha, estatus, seccion)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, '1')`,
        [lote, kilos, referencia, item, area, zona, pasillo, busqueda, fecha, estatusActual]
      );
    }

  } catch (error) {
    console.error("Error al ejecutar las consultas de inventario:", error);
    Alert.alert("Error SQL", "Ocurrió un problema al guardar los datos del escaneo.");
  }
};

