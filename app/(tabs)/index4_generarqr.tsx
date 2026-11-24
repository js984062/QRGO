import ParallaxScrollView from '@/components/parallax-scroll-view';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { iniciarListado } from '@/services/iniciar_empaque';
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


export default function HomeScreen3() {
  const db = useSQLiteContext(); // Conexion
  const router = useRouter();
  const abrirEnlace = () => {
  Linking.openURL('http://10.11.26.10/coinsa/empaque/empaques/index.php'); //subir los listados echos
};

//----

  
const Listado = async () => {
    try {
      // Ejecuta la creación de tablas e inserta en el contador
      const numListado = await iniciarListado(db);

      // envia a la pantalla 'listado' 
      router.push({
        pathname: '/empaque',
        params: { numListado: String(numListado) },
      });
    } catch (error) {
      Alert.alert("Error", "No se pudo iniciar el nuevo empaque.");
    }
  };

        const qr4 = () => {
    router.push({
      pathname: '/agregar_generarqr4',
    });
  };

      const qr5 = () => {
    router.push({
      pathname: '/agregar_generarqr5',
    });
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
        <ThemedText type="title">GENERAR QR</ThemedText>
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



<View style={styles.container}>
  <Text style={styles.nombre}>Codigo con 4 campos</Text>
  <TouchableOpacity
    style={styles.filaCard}
    onPress={qr4}
    activeOpacity={0.7}
  >
    <Image
      source={require('@/assets/images/iconqr.png')}
      style={styles.reactLogoA}
    />

    <View style={styles.columnaTexto}>
      <Text style={styles.nombre}>Lote</Text>
      <Text style={styles.nombre}>Kilos</Text>
      <Text style={styles.nombre}>Item</Text>
      <Text style={styles.nombre}>Referencia</Text>
    </View>
  </TouchableOpacity>
</View>



<View style={styles.container}>
  <Text style={styles.nombre}>Codigo con 5 campos</Text>
  <TouchableOpacity
    style={styles.filaCard}
    onPress={qr5}
    activeOpacity={0.7}
  >
    <Image
      source={require('@/assets/images/iconqr.png')}
      style={styles.reactLogoA}
    />

    <View style={styles.columnaTexto}>
      <Text style={styles.nombre}>Lote</Text>
      <Text style={styles.nombre}>Kilos</Text>
      <Text style={styles.nombre}>Item</Text>
      <Text style={styles.nombre}>Referencia</Text>
      <Text style={styles.nombreN}>Nombre</Text>
    </View>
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
  filaCard: {
    flexDirection: 'row', // Coloca los hijos en horizontal (2 columnas)
    alignItems: 'center',  // Centra verticalmente la imagen y el texto
    gap: 12,               // Separación entre columna 1 y columna 2
    padding: 12,
    borderRadius: 10,
    backgroundColor: '#f5f5f5',
  },
  columnaTexto: {
    flex: 1, // Fundamental para que el texto haga salto de línea y no desborde
  },
  tituloOpcion: {
    fontSize: 16,
    fontWeight: '600',
  },
  subtituloOpcion: {
    fontSize: 13,
    color: '#666',
    marginTop: 2,
  },
    linkText: {
    color: '#007AFF',
    textDecorationLine: 'underline',
  },
    reactLogoA: {
    height: 145,
    width: 140,
    bottom: 0,
    top: 0,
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
    borderRadius: 10,
    alignItems: 'center',
  },
  headerCard: {
    height: 210,
    backgroundColor: '#eeecec',
    borderRadius: 10,
    padding: 10,
    alignItems: 'center',
    marginBottom: 0,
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
    nombreN: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#3d3d79',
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
