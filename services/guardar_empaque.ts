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

    // 
    const idLimpio = rawId.replace(/-/g, '');
    return idLimpio.slice(-3).toUpperCase();
  } catch (error) {
    console.error('Error ID celular:', error);
    return '000'; // por defecto si no entra
  }
};

export const exportarEmpaqueAExcel = async (
  db: SQLiteDatabase,
  numEmpaque?: string
) => {
  try {
    const registros = await db.getAllAsync('SELECT empaque, lote, kilos, referencia, item, papel,  area, tipo, fecha, usuario FROM empaque;');

    if (!registros || registros.length === 0) {
      Alert.alert('Aviso', 'No hay datos en el empaque para exportar.');
      return;
    }

    //excel
    const hojaTrabajo = XLSX.utils.json_to_sheet(registros);
    const libroTrabajo = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(libroTrabajo, hojaTrabajo, 'Empaque');

    const excelBase64 = XLSX.write(libroTrabajo, {
      type: 'base64',
      bookType: 'xlsx',
    });

    const ns = await obtenerCodigoDispositivo();

    const ahora = new Date();
    const anio = ahora.getFullYear();
    const mes = String(ahora.getMonth() + 1).padStart(2, '0');
    const dia = String(ahora.getDate()).padStart(2, '0');
    const horas = String(ahora.getHours()).padStart(2, '0');
    const minutos = String(ahora.getMinutes()).padStart(2, '0');
    const segundos = String(ahora.getSeconds()).padStart(2, '0');


      const timestamp = `${dia}-${mes}-${anio}_${horas}:${minutos}:${segundos}`;

    const folio = numEmpaque && numEmpaque.trim() !== '' ? numEmpaque : 'General';

    const nombreArchivo = `Empaque_${folio}_${ns}_${timestamp}.xlsx`;

    console.log("Nombre:", nombreArchivo);

    const permisos =
      await FileSystem.StorageAccessFramework.requestDirectoryPermissionsAsync();

    if (permisos.granted) {

      const uriArchivoCreado =
        await FileSystem.StorageAccessFramework.createFileAsync( //aqui abre el buscador de archivos archivos
          permisos.directoryUri,
          nombreArchivo,
          'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
        );

      await FileSystem.writeAsStringAsync(uriArchivoCreado, excelBase64, {
        encoding: FileSystem.EncodingType.Base64,
      });


      Alert.alert(
        'Éxito',
        'El archivo Excel se guardó correctamente en el dispositivo.'
      );

//      await db.runAsync('DROP TABLE empaque;');
      await db.runAsync('delete from empaque;');
      await db.runAsync('UPDATE contador_empaque SET contador_empaque = contador_empaque + 1;');

    } else {
      Alert.alert(
        'Cancelado',
        'No se otorgaron permisos para guardar el archivo.'
      );
    }
  } catch (error) {
    console.error('Error al exportar:', error);
    Alert.alert('Error', 'No se pudo generar el archivo Excel.');
  }
};