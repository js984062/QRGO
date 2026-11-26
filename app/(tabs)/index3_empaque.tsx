import ParallaxScrollView from '@/components/parallax-scroll-view';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { iniciarEmpaque } from '@/services/iniciar_empaque';
import { useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import {
  Alert,
  Image,
  Linking,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';


export default function HomeScreen2() {
  const db = useSQLiteContext(); // Conexion
  const router = useRouter();
  const abrirEnlace = () => {
  Linking.openURL('http://10.11.26.10/coinsa/empaque/empaques/index.php'); //subir los empaques echos
};

//----

  
const Empaque = async () => {
    try {
      // Ejecuta la creación de tablas e inserta en el contador
      const numEmpaque = await iniciarEmpaque(db);

      // envia a la pantalla 'empaque' 
      router.push({
        pathname: '/empaque',
        params: { numEmpaque: String(numEmpaque) },
      });
    } catch (error) {
      Alert.alert("Error", "No se pudo iniciar el nuevo empaque.");
    }
  };

  const borrarTablaContadorEmpaque = () => {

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
            const borrar = await db.runAsync('DROP TABLE IF EXISTS contador_empaque;');
            if (borrar) {
              await db.runAsync('DROP TABLE IF EXISTS contador_empaque;');
              console.log('tabla contador_empaque borrada');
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

  //----------------------------------------------------------------------------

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
        <ThemedText type="title">Empaque</ThemedText>
      </ThemedView>

{/*
  <View style={styles.headerCard}>
    <View style={styles.infoContainer}>
      <Text style={styles.nombre}>1.- Importar Excel</Text>
      <Link href="https://10.11.26.10/coinsa/" style={styles.linkText}>
        <Image
          source={require('@/assets/images/down.png')}
          style={styles.reactLogoA}
        />
      </Link>
    </View>
  </View>
*/}



<View style={styles.headerCard}>
      <View style={styles.infoContainer}>
        <Text style={styles.nombre}>1.- Crear Empaque</Text>

          <TouchableOpacity 
            onPress={Empaque} // cualquier nombre de la funcion
            activeOpacity={0.7}
          >
            <Image
              source={require('@/assets/images/cargar.png')}
              style={styles.reactLogoA}
            />
          </TouchableOpacity>
        
      </View>
    </View>



<View style={styles.headerCard}>
  <View style={styles.infoContainer}>
    <Text style={styles.nombre}>2.- Exportar Excel</Text>
    
    <TouchableOpacity onPress={abrirEnlace}>
      <Image
        source={require('@/assets/images/up.png')}
        style={styles.reactLogoA}
      />
    </TouchableOpacity>
  </View>
</View>

    <View style={styles.headerCardC}>
        <TouchableOpacity onPress={borrarTablaContadorEmpaque}>
          <Image
            source={require('@/assets/images/setting2.png')}
            style={styles.reactLogoC}
          />
        </TouchableOpacity>
    </View>


      {/*
  <View style={styles.headerCard}>
    <View style={styles.infoContainer}>
      <Text style={styles.nombre}>1.- Importar Excel</Text>
      <Link href="https://10.11.26.10/coinsa/" style={styles.linkText}>
        <Image
          source={require('@/assets/images/down.png')}
          style={styles.reactLogoA}
        />
      </Link>
    </View>
  </View>
*/}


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
    height: 145,
    width: 140,
    bottom: 0,
    top: 15,
    left: 0,
//    position: 'absolute', 
  },
  stepContainer: {
    gap: 8,
    marginBottom: 8,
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
    height: 210,
    backgroundColor: '#eeecec',
    borderRadius: 10,
    padding: 10,
    alignItems: 'center',
    marginBottom: 0,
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
