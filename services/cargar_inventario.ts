import * as DocumentPicker from 'expo-document-picker';
import * as FileSystem from 'expo-file-system/legacy';
import { SQLiteDatabase } from 'expo-sqlite';
import { Alert } from 'react-native';
import * as XLSX from 'xlsx';

export const seleccionarYProcesarExcel = async (db: SQLiteDatabase) => {
  try {
          console.log(`cargando excel`)
    const resultado = await DocumentPicker.getDocumentAsync({
      type: [
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'application/vnd.ms-excel',
      ],
      copyToCacheDirectory: false, 
    });

    if (resultado.canceled || !resultado.assets) {
      return null;
    }

    const archivo = resultado.assets[0];
    console.log('URI original del selector:', archivo.uri);

    const archivoLocalUri = `${FileSystem.cacheDirectory}temp_excel_${Date.now()}.xlsx`;

    await FileSystem.copyAsync({
      from: archivo.uri,
      to: archivoLocalUri,
    });

    console.log('URI copiada y segura:', archivoLocalUri);
    const b64 = await FileSystem.readAsStringAsync(archivoLocalUri, {
      encoding: FileSystem.EncodingType.Base64,
    });

    if (!b64) {
      throw new Error('El archivo leído está vacío o no se pudo procesar en Base64.');
    }

    const binaryString = atob(b64);
    const len = binaryString.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
      bytes[i] = binaryString.charCodeAt(i);
    }

    const workbook = XLSX.read(bytes, { type: 'array', cellDates: true });
    const nombrePrimeraHoja = workbook.SheetNames[0];
    const hoja = workbook.Sheets[nombrePrimeraHoja];

    const aDatos: any[][] = XLSX.utils.sheet_to_json(hoja, { header: 1 });

    if (!aDatos || aDatos.length === 0) {
      Alert.alert('Aviso', 'El archivo Excel está vacío.');
      return null;
    }

//    await db.runAsync('DROP TABLE inventario;');

    await db.execAsync(`
      PRAGMA journal_mode = WAL;
      CREATE TABLE IF NOT EXISTS inventario (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        lote TEXT,
        referencia TEXT,
        kilos TEXT,
        item TEXT,
        bodega TEXT,
        zona TEXT,
        pasillo TEXT,

        lote1 TEXT,
        referencia1 TEXT,
        kilos1 TEXT,
        item1 TEXT,
        bodega1 TEXT,
        zona1 TEXT,
        pasillo1 TEXT,

        usuario TEXT,
        fecha TEXT,
        estatus TEXT,
        seccion TEXT
      );
    `);

    let filasInsertadas = 0;

    const ahora = new Date();
    const anio = ahora.getFullYear();
    const mes = String(ahora.getMonth() + 1).padStart(2, '0');
    const dia = String(ahora.getDate()).padStart(2, '0');
    const horas = String(ahora.getHours()).padStart(2, '0');
    const minutos = String(ahora.getMinutes()).padStart(2, '0');
    const segundos = String(ahora.getSeconds()).padStart(2, '0');

    const fechaActual  = `${dia}/${mes}/${anio}-${horas}:${minutos}:${segundos}`;

    await db.withTransactionAsync(async () => {  
      let i = 1;
      while (i < aDatos.length) {
        const fila = aDatos[i];
        if (fila && fila.length > 0) {
          const lote = String(fila[0] ?? '');
          const kilos = String(fila[1] ?? '');
          const referencia = String(fila[2] ?? '');
          const item = String(fila[3] ?? '');
          const bodega = String(fila[4] ?? '');
          const zona = String(fila[5] ?? '');
          const pasillo = String(fila[6] ?? '');
          const usuario = String('No usuario');
          const fecha = fechaActual;
          const estatus = String('sin estatus'); 
          const seccion = String('0'); 

          await db.runAsync(
            `INSERT INTO inventario 
              (lote, kilos, referencia, item, bodega, zona, pasillo, usuario, fecha, estatus, seccion) 
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?);`,
            [lote, kilos, referencia, item, bodega, zona, pasillo, usuario, fecha, estatus, seccion]
          );
          filasInsertadas++;
        }
        i++;
      }
    });

    Alert.alert('Cargado', `Se cargaron ${filasInsertadas} Registros`);

    return {
      nombreArchivo: archivo.name,
      totalInsertados: filasInsertadas,
    };

  } catch (error: any) {
    console.error('Error detallado:', error);
    Alert.alert('Error Excel', error.message || 'No se pudo leer el archivo.');
    return null;
  }
};