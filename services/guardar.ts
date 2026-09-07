import * as Application from 'expo-application';
import * as FileSystem from 'expo-file-system/legacy';
import { SQLiteDatabase } from 'expo-sqlite';
import { Alert, Platform } from 'react-native';
import * as XLSX from 'xlsx';

const obtenerCodigoDispositivo = async (): Promise<string> => {
  try {
    let rawId = '';
    
    if (Platform.OS === 'android') {
      rawId = Application.getAndroidId() || 'DEV';
    } else if (Platform.OS === 'ios') {
      const iosId = await Application.getIosIdForVendorAsync();
      rawId = iosId || 'DEV';
    }

    // Limpiamos guiones por si viene en formato UUID de iOS y tomamos los últimos 3 caracteres en mayúsculas
    const idLimpio = rawId.replace(/-/g, '');
    return idLimpio.slice(-3).toUpperCase();
  } catch (error) {
    console.error('Error al obtener ID del celular:', error);
    return '000'; // Valor de respaldo por si falla la lectura
  }
};

export const exportarInventarioAExcel = async (
  db: SQLiteDatabase,
) => {
  try {
    const registros = await db.getAllAsync('SELECT lote, kilos, referencia, item, bodega, zona, pasillo,lote1, kilos1, referencia1, item1, bodega1, zona1, pasillo1, estatus, seccion, usuario, fecha FROM Inventario;');

    if (!registros || registros.length === 0) {
      Alert.alert('Aviso', 'No hay datos en el invetario para exportar.');
      return;
    }

    // 1. Generar la hoja y el libro de Excel
    const hojaTrabajo = XLSX.utils.json_to_sheet(registros);
    const libroTrabajo = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(libroTrabajo, hojaTrabajo, 'Inventario');

    const excelBase64 = XLSX.write(libroTrabajo, {
      type: 'base64',
      bookType: 'xlsx',
    });

        const ns = await obtenerCodigoDispositivo();

    // 2. Formatear la fecha y definir el nombre del archivo
const ahora = new Date();
    const anio = ahora.getFullYear();
    const mes = String(ahora.getMonth() + 1).padStart(2, '0');
    const dia = String(ahora.getDate()).padStart(2, '0');
    const horas = String(ahora.getHours()).padStart(2, '0');
    const minutos = String(ahora.getMinutes()).padStart(2, '0');
    const segundos = String(ahora.getSeconds()).padStart(2, '0');

    // Formato de timestamp: 2026-09-01_09-18-05
    const timestamp = `${anio}-${mes}-${dia}_${horas}-${minutos}-${segundos}`;


    // Ejemplo de resultado: Listado_General_2026-09-01_09-18-05.xlsx
    const nombreArchivo = `Inventario_rev_${timestamp}_${ns}.xlsx`;

    // 3. Pedir permiso al usuario para elegir la carpeta (Descargas / Memoria Local)
    const permisos =
      await FileSystem.StorageAccessFramework.requestDirectoryPermissionsAsync();

    if (permisos.granted) {
      // 4. Crear el archivo en la carpeta elegida
      const uriArchivoCreado =
        await FileSystem.StorageAccessFramework.createFileAsync(
          permisos.directoryUri,
          nombreArchivo,
          'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
        );

      // 5. Escribir el contenido Base64 en el archivo creado
      await FileSystem.writeAsStringAsync(uriArchivoCreado, excelBase64, {
        encoding: FileSystem.EncodingType.Base64,
      });

      Alert.alert(
        'Éxito',
        'El archivo Excel se guardó correctamente en el dispositivo.'
      );
    } else {
      Alert.alert(
        'Cancelado',
        'No se guardo el archivo.'
      );
    }
  } catch (error) {
    console.error('Error al exportar:', error);
    Alert.alert('Error', 'No se pudo generar el archivo Excel.');
  }
};