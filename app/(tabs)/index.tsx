import ParallaxScrollView from '@/components/parallax-scroll-view';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { iniciarEmpaque } from '@/services/iniciar_empaque';
import { iniciarInventario } from '@/services/iniciar_inventario';
import { iniciarListado } from '@/services/iniciar_listado';
import * as Application from 'expo-application';
import { useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import {
  Alert,
  Image,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';

export default function IndexScreen() {
    const db = useSQLiteContext(); // Conexion

  const router = useRouter();

const handleinventario = async () => {
    try {
      // Ejecuta la creación de tablas e inserta en el contador
      const numInventario = await iniciarInventario(db);

      // envia a la pantalla 'Inventario' 
      router.push({
        pathname: '/index1_inventario',
        params: { numInventario: String(numInventario) },
      });
    } catch (error) {
      Alert.alert("Error", "No se pudo iniciar el nuevo Inventario.");
    }
  };

    const handlelistado = () => {
    router.push({
      pathname: '/index2_listado',
    });
  };

  const handlelistado2 = async () => {
    try {
      // Ejecuta la creación de tablas e inserta en el contador
      const iniciarl = await iniciarListado(db);
      // envia a la pantalla 'Inventario' 
      router.push({
        pathname: '/index2_listado',
      });
    } catch (error) {
      Alert.alert("Error", "No se pudo iniciar el nuevo Inventario.");
    }
  };

      const handleempaque = () => {
    router.push({
      pathname: '/index3_empaque',
    });
  };

    const handleempaque2 = async () => {
    try {
      // Ejecuta la creación de tablas e inserta en el contador
      const iniciare = await iniciarEmpaque(db);
      // envia a la pantalla 'Inventario' 
      router.push({
        pathname: '/index3_empaque',
      });
    } catch (error) {
      Alert.alert("Error", "No se pudo iniciar el nuevo Inventario.");
    }
  };

        const handleqr = () => {
    router.push({
      pathname: '/index4_generarqr',
    });
  };

  //----nombre del dispositivo-------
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
    const ns = obtenerCodigoDispositivo();
  //-----------
    const borrarTablaInventario = () => {

  Alert.alert(
    'Atencion', // Título de la alerta
  'Si presenta problemas para realizar el invenatrio pendiente, es necesario borrar los datos e iniciar de nuevo', // Mensaje
    [
      {
        text: 'Cancelar',
        style: 'cancel',
      },
      {
        text: 'Continuar',
        onPress: async () => {
          try {
            const borrar = await db.runAsync('DROP TABLE IF EXISTS inventario;');
            if (borrar) {
              await db.runAsync('DROP TABLE IF EXISTS inventario;');
              console.log('tabla iventario borrada');
            } else {
              Alert.alert('Error', 'No se puede borrar.');
            }
          } catch (error) {
            console.error('Error al abrir la URL:', error);
//          Alert.alert('Error', 'Ocurrió un problema al intentar abrir el sitio web.');
          }
        },
      },
    ]
  );
};
  const borrarTablaListado = () => {

  Alert.alert(
    'Atencion', // Título de la alerta
  'Si presenta problemas para realizar el Listado pendiente, es necesario borrar los datos e iniciar de nuevo', // Mensaje
    [
      {
        text: 'Cancelar',
        style: 'cancel',
      },
      {
        text: 'Continuar',
        onPress: async () => {
          try {
            const borrar = await db.runAsync('DROP TABLE IF EXISTS listado;');
            if (borrar) {
              await db.runAsync('DROP TABLE IF EXISTS listado;');
              console.log('tabla listado borrada');
            } else {
              Alert.alert('Error', 'No se puede borrar.');
            }
          } catch (error) {
            console.error('Error al abrir la URL:', error);
//          Alert.alert('Error', 'Ocurrió un problema al intentar abrir el sitio web.');
          }
        },
      },
    ]
  );
};
  const borrarTablaEmpaque = () => {

  Alert.alert(
    'Atencion', // Título de la alerta
  'Si presenta problemas para realizar el Empaque pendiente, es necesario borrar los datos e iniciar de nuevo', // Mensaje
    [
      {
        text: 'Cancelar',
        style: 'cancel',
      },
      {
        text: 'Continuar',
        onPress: async () => {
          try {
            const borrar = await db.runAsync('DROP TABLE IF EXISTS empaque;');
            if (borrar) {
              await db.runAsync('DROP TABLE IF EXISTS empaque;');
              console.log('tabla empaque borrada');
            } else {
              Alert.alert('Error', 'No se puede borrar.');
            }
          } catch (error) {
            console.error('Error al abrir la URL:', error);
//          Alert.alert('Error', 'Ocurrió un problema al intentar abrir el sitio web.');
          }
        },
      },
    ]
  );
};

  //-----------

  return (
    <ParallaxScrollView
     headerBackgroundColor={{ light: '#1e0e96', dark: '#1e0e96' }}
      headerImage={
        <Image
        source={require('@/assets/images/copamex.png')}
          style={styles.reactLogo}
        />
      }>

      <ThemedView style={styles.titleContainer}>
      </ThemedView>

      <ThemedView style={styles.titleContainer}>
        <ThemedText type="title">Dispositivo:{ns} </ThemedText>
      </ThemedView>


<View style={styles.headerCard}>
      <View style={styles.infoContainer}>
        <Text style={styles.nombre}>INVENTARIO</Text>

          <TouchableOpacity 
            onPress={handleinventario} // cualquier nombre de la funcion
            activeOpacity={0.7}
          >
            <Image
              source={require('@/assets/images/inventario.jpg')}
              style={styles.reactLogoA}
            />
          </TouchableOpacity>
        
      </View>
    </View>

    <View style={styles.headerCard}>
      <View style={styles.infoContainer}>
        <Text style={styles.nombre}>LISTADO</Text>

          <TouchableOpacity 
            onPress={handlelistado2} // cualquier nombre de la funcion
            activeOpacity={0.7}
          >
            <Image
              source={require('@/assets/images/listado.png')}
              style={styles.reactLogoA}
            />
          </TouchableOpacity>
        
      </View>
    </View>


        <View style={styles.headerCard}>
      <View style={styles.infoContainer}>
        <Text style={styles.nombre}>EMPAQUE</Text>

          <TouchableOpacity 
            onPress={handleempaque2} // cualquier nombre de la funcion
            activeOpacity={0.7}
          >
            <Image
              source={require('@/assets/images/empaque.webp')}
              style={styles.reactLogoA}
            />
          </TouchableOpacity>
        
      </View>
    </View>

            <View style={styles.headerCard}>
      <View style={styles.infoContainer}>
        <Text style={styles.nombre}>GENERAR QR</Text>

          <TouchableOpacity 
            onPress={handleqr} // cualquier nombre de la funcion
            activeOpacity={0.7}
          >
            <Image
              source={require('@/assets/images/imagenescanera.png')}
              style={styles.reactLogoB}
            />
          </TouchableOpacity>
        
      </View>
    </View>

{/*-----------------------------------------------------------------------*/}
  <View style={styles.headerC}>

    <View style={styles.headerCardC}>
        <TouchableOpacity onPress={borrarTablaInventario}>
          <Image
            source={require('@/assets/images/setting2.png')}
            style={styles.reactLogoC}
          />
        </TouchableOpacity>
    </View>

    <View style={styles.headerCardC}>
        <TouchableOpacity onPress={borrarTablaListado}>
          <Image
            source={require('@/assets/images/setting2.png')}
            style={styles.reactLogoC}
          />
        </TouchableOpacity>
    </View>

    <View style={styles.headerCardC}>
        <TouchableOpacity onPress={borrarTablaEmpaque}>
          <Image
            source={require('@/assets/images/setting2.png')}
            style={styles.reactLogoC}
          />
        </TouchableOpacity>
    </View>
    
</View>




    </ParallaxScrollView>
  );
}

const styles = StyleSheet.create({
  titleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
    linkText: {
    color: '#007AFF',
    textDecorationLine: 'underline',
  },
    reactLogoA: {
    height: 190,
    width: 340,
    bottom: 0,
    top: 15,
    left: 0,
  },
      reactLogoB: {
    height: 210,
    width: 230,
    bottom: 0,
    top: 5,
    left: 0,
  },
        headerC: {
    height: 70,
    width: 70,
    borderRadius: 10,
    alignItems: 'center',
    flexDirection: 'row',
    gap: 8,
  },
      headerCardC: {
    height: 70,
    width: 70,
    backgroundColor: '#eeecec',
    borderRadius: 10,
    padding: 13,
    alignItems: 'center',
    flexDirection: 'row',
    borderWidth: 3,
    borderColor: '#758cd6',
  },
  reactLogoC: {
    height: 40,
    width: 40,
    alignItems: 'center',
  },
  stepContainer: {
    gap: 8,
    marginBottom: 6,
  },
  reactLogo: {
    height: 250,
    width: 230,
    bottom: 0,
    top: 0,
    left: 0,
    position: 'absolute', 
  },
  container: {
    flex: 1,
    backgroundColor: '#F5F5F7',
    padding: 16,
  },
  headerCard: {
    height: 260,
    backgroundColor: '#fffdfd',
    borderRadius: 10,
    padding: 10,
    alignItems: 'center',
    marginBottom: 0,
    borderWidth: 3,
    borderColor: '#758cd6',
  },
  avatar: {
    width: 90,
    height: 90,
    borderRadius: 45, // La mitad del width/height para hacerla completamente circular
    marginBottom: 12,
  },
  infoContainer: {
    alignItems: 'center',
  },
  nombre: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1C1C1E',
  },
  rol: {
    fontSize: 14,
    color: '#8E8E93',
    marginTop: 4,
  },
  statsContainer: {
    flexDirection: 'row', // Alinea los "hijos" horizontalmente (en fila)
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  statBox: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 0,  //Esquina redonde
    alignItems: 'center',
    marginHorizontal: 4,
  },
    statBoxV: { // cuando ya esta en el inventario
    flex: 1,
    backgroundColor: '#5fe573',
    padding: 16,
    borderRadius: 0,
    alignItems: 'center',
    marginHorizontal: 4,
  },
    statNumeroV: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#e8e9ea',
  },
    statBoxA: { //cuando se actualiza un campo del inventario
    flex: 1,
    backgroundColor: '#fffacd',
    padding: 16,
    color: '#3b8659',
    borderRadius: 0,
    alignItems: 'center',
    marginHorizontal: 4,
  },
    statNumeroA: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#2d5e9f',
  },
    statBoxR: { //cuando no esta en el inventario
    flex: 1,
    backgroundColor: '#efa24ade',
    padding: 16,
    borderRadius: 0,
    alignItems: 'center',
    marginHorizontal: 4,
  },
    statNumeroR: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#ffffff',
  },
  statNumero: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#007AFF',
  },
  statEtiqueta: {
    fontSize: 12,
    color: '#8E8E93',
    marginTop: 2,
  },
  accionesContainer: {
    gap: 10, // Espaciado entre los botones
  },
  botonPrimario: {
    backgroundColor: '#007AFF',
    paddingVertical: 14,
    borderRadius: 0,
    alignItems: 'center',
  },
  textoBotonPrimario: {
    color: '#FFFFFF',
    fontWeight: '600',
    fontSize: 16,
  },
  botonSecundario: {
    backgroundColor: '#E5E5EA',
    paddingVertical: 14,
    borderRadius: 0,
    alignItems: 'center',
  },
  textoBotonSecundario: {
    color: '#FF3B30',
    fontWeight: '600',
    fontSize: 16,
  },});
