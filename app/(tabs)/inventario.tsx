import ParallaxScrollView from '@/components/parallax-scroll-view';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { exportarInventarioAExcel } from '@/services/guardar_inventario';
import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import {
  Alert,
  Image,
  Pressable,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  useColorScheme,
} from 'react-native';

//var del query
interface RegistroInventario {
  id: number;

  lote1: string;
  kilos1: string;
  referencia1: string;
  item1: string;

  estatus: string;
}

export default function TabTwoScreen() {
  const router = useRouter(); //cambiar de pantalla

  //trea de otra pantalla (ubicacion_invemtario.tsx) esas variables
  const { area, zona, pasillo, busqueda, nivel, } = useLocalSearchParams<{
    area?: string;
    zona?: string;
    pasillo?: string;
    busqueda?: string;
    nivel?:string;
  }>();

  //cuando presiona para ir a export ya lleva esos datos
  const handleRegresarAExport = () => {
    router.push({
      pathname: '/ubicacion_inventario',
      params: {
        area: area,
        zona: zona,
        pasillo: pasillo,
        busqueda: busqueda,
        nivel: nivel,
      },
    });
  };

const db = useSQLiteContext();//conexion

//--------imprime todo lo registrado en la pantalla para V o A---------
const [inventario, setInventario] = useState<RegistroInventario[]>([]);
useFocusEffect(
  useCallback(() => {
    let estaActivo = true;

    if (!area || !zona || !pasillo) {
      setInventario([]);
      return;
    }

    const cargarInventario = async () => {
      try {
        const resultado = await db.getAllAsync<RegistroInventario>( 
//          "SELECT * FROM inventario WHERE estatus <> 'sin estatus' AND bodega = ? AND zona = ? AND pasillo = ?;",
//          [area, zona, pasillo]
         "SELECT * FROM inventario WHERE estatus <> 'sin estatus' ORDER BY fecha ASC;"
        );

        if (estaActivo) {
          setInventario(resultado);
        }
      } catch (error) {
        console.error('Error al cargar inventario:', error);
      }
    };

    cargarInventario();

    return () => {
      estaActivo = false;
    };
  }, [db, area, zona, pasillo]) //se usan las variables
);
//------------------------imprime todo lo registrado en la pantalla para v o a--------------------------------


//------------query que imprime dependiendo dende esta------------
const [numZona, setNumZona] = useState<number | null>(null);
const [numArea, setNumArea] = useState<number | null>(null);
const [numPasillo, setNumPasillo] = useState<number | null>(null);

useFocusEffect(
    useCallback(() => {
      let estaVisto = true;

      if (!area || !zona || !pasillo || busqueda === '') {

        setNumZona(null);
        setNumArea(null);
        setNumPasillo(null);
        return;
      }

      const obtenerConteos = async () => {
        try {
          const resultado = await db.getFirstAsync<{
            totalZona: number;
            totalArea: number;
            totalPasillo: number;
          }>(
            `SELECT 
              COUNT(CASE WHEN zona = ? THEN 1 END) as totalZona,
              COUNT(CASE WHEN bodega = ? THEN 1 END) as totalArea,
              COUNT(CASE WHEN pasillo = ? THEN 1 END) as totalPasillo
             FROM inventario;`,
            [zona, area, pasillo] //variables
          );

          if (estaVisto && resultado) {
            setNumZona(resultado.totalZona);
            setNumArea(resultado.totalArea);
            setNumPasillo(resultado.totalPasillo);
          }
        } catch (error) {
          console.error('Error al consultar conteos:', error);
        }
      };
      obtenerConteos();
      return () => {
        estaVisto = false;
      };
    }, [db, area, zona, pasillo])
  );
//------------query que imprime dependiendo dende esta------------

const colorScheme = useColorScheme(); 

  const backgroundColor = colorScheme === 'dark' ? '#151718|' : 'white';

//-------------cuenta los que estan en cada estatus-------------------
const [registrosVerificados,  setRegistrosVerificados] = useState<number>(0);
const [registrosActualizados, setRegistrosActualizados] = useState<number>(0);
const [registrosNuevos,       setRegistrosNuevos]   = useState<number>(0);
const [registrosDuplicados,   setRegistrosDuplicados]   = useState<number>(0);

useFocusEffect(
    useCallback(() => {
      let esperar = true;
//--------
      const registrosVerificados = async () => {
        try {
          const resultado = await db.getFirstAsync<{ total: number }>(
            'SELECT COUNT(*) as total FROM inventario WHERE estatus = "verificado";'
          );

          if (esperar && resultado) {
            setRegistrosVerificados(resultado.total);
          }
        } catch (error) {
          console.error('Error:', error);
        }
      };
//--------
            const registrosActualizados = async () => {
        try {
          const resultado2 = await db.getFirstAsync<{ total: number }>(
            'SELECT COUNT(*) as total FROM inventario WHERE estatus = "actualizado";'
          );

          if (esperar && resultado2) {
            setRegistrosActualizados(resultado2.total);
          }
        } catch (error) {
          console.error('Error:', error);
        }
      };
//--------
      const registrosNuevos = async () => {
        try {
          const resultado3 = await db.getFirstAsync<{ total: number }>(
            'SELECT COUNT(*) as total FROM inventario WHERE estatus = "nuevo";'
          );

          if (esperar && resultado3) {
            setRegistrosNuevos(resultado3.total);
          }
        } catch (error) {
          console.error('Error:', error);
        }
      };
//--------
      const registrosDuplicados = async () => {
        try {
          const resultado4 = await db.getFirstAsync<{ total: number }>(
            'SELECT COUNT(*) as total FROM inventario WHERE estatus = "duplicado";'
          );

          if (esperar && resultado4) {
            setRegistrosDuplicados(resultado4.total);
          }
        } catch (error) {
          console.error('Error:', error);
        }
      };
//--------
      registrosVerificados();
      registrosActualizados();
      registrosNuevos();
      registrosDuplicados();

      return () => {
        esperar = false;
      };
    }, [db])
  );
//-------------cuenta los que estan en cada estatus-------------------


//-----------------------------termina y guarda en excel---------------------------------------
const confirmarYGuardar = () => {
    Alert.alert(
      'ATENCION', // Título
      'Los datos actuales se borraran y el proceso se reiniciara, estas seguro de continuar?', // Mensaje
      [
        {
          text: 'Cancelar',
          style: 'cancel',
        },
        {
          text: 'Aceptar',
          onPress: async () => {
            await exportarInventarioAExcel(db);
            router.push('/');
          },
        },
      ]
    );
  };
  //-----------------------------termina y guarda en excel---------------------------------------

const handlePresionar = () => {
  router.push({
    pathname: '/agregar_inventario', // Navega a la pantalla del escáner
    params: { area, zona, pasillo, busqueda, nivel, },
  });
};
//--------------------------------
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
        <ThemedText type="title">Actualizar Inventario</ThemedText>
      </ThemedView>

    <View style={styles.statsContainer}>

<TouchableOpacity onPress={handlePresionar} activeOpacity={0.7}>
  <View style={styles.statBox}>
    <View style={styles.textoContainer} />
    <Image
      source={require('@/assets/images/imagenescaner.png')} 
      style={styles.imagenescaner}
    />
  </View>
</TouchableOpacity>



    <Pressable
      style={
    (busqueda == "" || !area || !zona || !pasillo) // si falta el usuario advierte
      ? styles.statBoxBA  
      : styles.statBoxBO  
  }
        onPress={handleRegresarAExport}
    >
      <Text style={styles.statNumero}>{busqueda ?? 'USUARIO'} </Text>
      <Text style={styles.statEtiqueta}>Bodega: {area ?? 'SELECCIONAR'}</Text>
      <Text style={styles.statEtiqueta}>Area: {zona ?? 'SELECCIONAR'} </Text>
      <Text style={styles.statEtiqueta}>Pasillo:{pasillo ?? 'SELECCIONAR'} </Text>
      <Text style={styles.statEtiqueta}>nivel:{nivel ?? 'SELECCIONAR'} </Text>
    </Pressable>
</View>
{/*
---------------------cuenta cuantos hay por zona area y pasillo--------------------------------------------
*/}
      <View style={styles.statsContainer}>
        <View style={styles.statBoxBOA}>
          <Text style={styles.statNumero}>{numArea}</Text> 
          <Text style={styles.statEtiqueta}>En bodega:</Text>
          <Text style={styles.statEtiqueta}>{area}</Text>
        </View>
        <View style={styles.statBoxBOA}>
          <Text style={styles.statNumero}>{numZona}</Text>
          <Text style={styles.statEtiqueta}>En area:</Text>
          <Text style={styles.statEtiqueta}>{zona}</Text>
        </View>
        <View style={styles.statBoxBOA}>
          <Text style={styles.statNumero}>{numPasillo}</Text>
          <Text style={styles.statEtiqueta}>En pasillo:</Text>
                    <Text style={styles.statEtiqueta}>{pasillo}</Text>
        </View>
      </View>
{/*
-----------------------------------------------------------------
*/}

      <View style={styles.statsContainer}>
        <View style={styles.statBoxV}>
          <Text style={styles.statNumero}>{registrosVerificados}</Text>
          <Text style={styles.statEtiqueta}>Verificados / Iguales</Text>
        </View>
        <View style={styles.statBoxA}>
          <Text style={styles.statNumero}>{registrosActualizados}</Text>
          <Text style={styles.statEtiqueta}>Actualizados</Text>
        </View>
        <View style={styles.statBoxR}>
          <Text style={styles.statNumero}>{registrosNuevos}</Text>
          <Text style={styles.statEtiqueta}>Nuevos</Text>
        </View>
      </View>
        <View style={styles.statBoxN}>
          <Text style={styles.statNumero}>{registrosDuplicados}</Text>
          <Text style={styles.statEtiqueta}>Duplicados</Text>
        </View>
        
      <View style={styles.accionesContainer}>
<TouchableOpacity 
        style={styles.botonPrimario}
        activeOpacity={0.8} 
        onPress={confirmarYGuardar}
      >
        <Text style={styles.textoBotonPrimario}>Guardar en Excel</Text>
      </TouchableOpacity>
      </View>

{/*
-----------------------------------------------------------------
*/}

<View style={[styles.container, { backgroundColor }]}>
{inventario.length > 0 ? (
  inventario.map((column) => (
    <View key={column.id} style={styles.statsContainer}>
      <View style={styles.statBoxG}>
        <Text style={styles.statEtiqueta}>Lote: {column.lote1  ?? 'Duplicado'}</Text>
        <Text style={styles.statEtiqueta}>Kg: {column.kilos1 ?? 'Duplicado'}</Text>
        <Text style={styles.statEtiqueta}>Ref: {column.referencia1 ?? 'Duplicado'}</Text>
        <Text style={styles.statEtiqueta}>Item: {column.item1  ?? 'Duplicado'}</Text>
      </View>
      <View
  style={
    column.estatus === 'verificado'
      ? styles.statBoxV
      : column.estatus === 'nuevo'
      ? styles.statBoxR
      : column.estatus === 'actualizado'
      ? styles.statBoxA
      : column.estatus === 'duplicado'
      ? styles.statBoxN
      : styles.statBoxBO //si ninguno agarra
  }
>
        <Text style={styles.statNumero}>Estado</Text>
        <Text style={styles.statEtiqueta}>{column.estatus}</Text>
      </View>
    </View>
  ))
) : (
  <Text style={styles.textoVacio}>No hay rollos verificados o actualizados</Text>
)}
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
  textoVacio: {
    textAlign: 'center',
    marginTop: 30,
    color: '#d61fbe',
    fontSize: 14,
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
    //    backgroundColor: light: '#1e0e96', dark: '#1e0e96', //fondo lista de rollo
    padding: 16,
  },
  headerCard: {
    height: 80,
    backgroundColor: '#FFFFFF',
    borderRadius: 0,
    padding: 10,
    alignItems: 'center',
    marginBottom: 10,
  },
  avatar: {
    width: 90,
    height: 90,
    borderRadius: 45, // La mitad del width/height para hacerla completamente circular
    marginBottom: 12,
  },
  infoContainer: {
  width: 340,
  height: 100,
  alignItems: 'center',       // Centra horizontalmente el texto/imágenes internos
  justifyContent: 'center',   // Centra verticalmente el texto/imágenes internos
  marginBottom: 8,
  backgroundColor: '#eeecec',
  },
  nombre: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1C1C1E',
  },
  rol: {
    fontSize: 14,
    color: '#8E8E93',
    marginTop: 4,
  },
  statsContainer: {
    flexDirection: 'row', // Alinea los hijos horizontalmente
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  imagenescaner: {
    width: 100,                   
    height: 100,                  
    resizeMode: 'contain',
  },
statBox: {
    flex: 1,   //estira todo
    flexDirection: 'row',        
    alignItems: 'center',        
    justifyContent: 'space-between', 
    backgroundColor: '#eeecec',
    borderRadius: 10,
    paddingVertical: 16,
    paddingHorizontal: 20,
    marginHorizontal: 4,
  },
  textoContainer: {
    flex: 1,                    
    paddingRight: 10,           
  },
    statBoxG: { //cuando se actualiza un campo del inventario
    flex: 1,
    backgroundColor: '#dad4d4',
    padding: 16,
    color: '#3b8659',
    borderRadius: 10,
    alignItems: 'center',
    marginHorizontal: 4,
  },
    statBoxBO: { //cuando se actualiza un campo del inventario
    flex: 1,
    backgroundColor: '#9992d8',
    borderColor: '#758cd6',
    padding: 16,
    color: '#3b8659',
    borderRadius: 10,
    alignItems: 'center',
    marginHorizontal: 4,
    borderWidth: 4,
  },
    statBoxBOA: { //cuando se actualiza un campo del inventario
    flex: 1,
    backgroundColor: '#858588',
    padding: 0,
    borderRadius: 10,
    alignItems: 'center',
    marginHorizontal: 6,
    height : 65,
  },
    statBoxBA: { //cuando se actualiza un campo del inventario
    flex: 1,
    backgroundColor: '#d89692',
    borderColor: '#e13a3a',
    padding: 16,
    color: '#3b8659',
    borderRadius: 10,
    alignItems: 'center',
    marginHorizontal: 4,
    borderWidth: 4,
  },
    statNumeroV: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#e8e9ea',
  },
    statBoxA: { 
    flex: 1,
    backgroundColor: '#f8f535',
    padding: 16,
    color: '#3b8659',
    borderRadius: 10,
    alignItems: 'center',
    marginHorizontal: 4,
  },
    statBoxV: { // cuando ya esta en el inventario
    flex: 1,
    backgroundColor: '#1be839',
    padding: 16,
    borderRadius: 10,
    alignItems: 'center',
    marginHorizontal: 4, //de la pared hacia la derecha
  },
    statBoxR: { //cuando no esta en el inventario
    flex: 1,
    backgroundColor: '#ef4a4ade',
    padding: 16,
    borderRadius: 10,
    alignItems: 'center',
    marginHorizontal: 4,
  },
    statBoxN: { //cuando esta duplicado
    flex: 1,
    backgroundColor: '#ff8400de',
    padding: 16,
    borderRadius: 10,
    alignItems: 'center',
    marginHorizontal: 4,
  },
    statBox0: {
    backgroundColor: '#eeecec',
    flex: 1,   //estira todo
    flexDirection: 'row',        
    alignItems: 'center',        
    justifyContent: 'space-between', 
    borderRadius: 10,
    paddingVertical: 16,
    paddingHorizontal: 20,
    marginHorizontal: 4,
  },
    statNumeroA: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#2d5e9f',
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
    color: '#1c1c7b',
    marginTop: 2,
  },
  accionesContainer: {
    gap: 10, // Espaciado entre los botones
  },
  botonPrimario: {
    backgroundColor: '#007AFF',
    paddingVertical: 14,
    borderRadius: 10,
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
  },
});
