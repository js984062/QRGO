import ParallaxScrollView from '@/components/parallax-scroll-view';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { exportarListadoAExcel } from '@/services/guardarlist';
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
  View
} from 'react-native';

//var globales del query
interface ItemListado {
  id: number;
  lote: string;
  kilos: string;
  referencia: string;
  item: string;
  tipo: string;
  area: string;
  zona: string;
  pasillo: string;
  fecha: string;
  usuario: string;
  transporte?: string;
  caja?: string;
  papel?: string;
}


export default function TabTwoScreen() {
  const router = useRouter(); //cambiar de pantalla
  const db = useSQLiteContext();//conexion

  const [registros, setRegistros] = useState<ItemListado[]>([]);

  const { numListado } = useLocalSearchParams<{ //lo trae de index2
  numListado?: string;
  }>();

    const nuevo = () => { //boton
    router.push({
      pathname: '/agregar', //botones para el listado
        params: {
        area: area,
        zona: zona,
        pasillo: pasillo,
        busqueda: busqueda,
        numListado: numListado,
      },
    });
  };

  //trea de otra pantalla (agregar.tsx) esas variables
  const { area, zona, pasillo, busqueda } = useLocalSearchParams<{
    area?: string;
    zona?: string;
    pasillo?: string;
    busqueda?: string;
  }>();


  //cuando presiona para ir a ubicacion ya lleva esos datos
  const handleRegresarAExport = () => { //boton
    router.push({
      pathname: '/ubicacion',
      params: {
        area: area,
        zona: zona,
        pasillo: pasillo,
        busqueda: busqueda,
        numListado: numListado
      },
    });
  };


//------------query que imprime cuantos hay donde estas------------ //listo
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
              COUNT(CASE WHEN area = ? THEN 1 END) as totalArea,
              COUNT(CASE WHEN pasillo = ? THEN 1 END) as totalPasillo
             FROM listado;`,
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
//------------query que imprime dependiendo dende esta------------ //listo



//-------------cuenta los que estan insertados-------------------
const [registrados,   setRegistrados]   = useState<number>(0);
useFocusEffect(
    useCallback(() => {
      let esperar = true;

      const registrados = async () => {
        try {
          const resultado4 = await db.getFirstAsync<{ total: number }>(
            'SELECT COUNT(*) as total FROM listado;'
          );

          if (esperar && resultado4) {
            setRegistrados(resultado4.total);
          }
        } catch (error) {
          console.error('Error:', error);
        }
      };
      registrados();
      return () => {
        esperar = false;
      };
    }, [db])
  );
//-------------cuenta los que estan-------------------

const obtenerListado = async () => {
    try {
      // Si quieres filtrar por un folio específico:
      // const res = await db.getAllAsync<ItemListado>('SELECT * FROM listado WHERE numListado = ? ORDER BY id DESC', [numListado]);
      
      const res = await db.getAllAsync<ItemListado>(
        'SELECT * FROM listado ORDER BY id DESC'
      );
      setRegistros(res);
    } catch (error) {
      console.error("Error al consultar la tabla listado:", error);
      Alert.alert("Error SQL", "No se pudieron obtener los registros.");
    }
  };

  // Recargar la lista cada vez que la pantalla toma foco
  useFocusEffect(
    useCallback(() => {
      obtenerListado();
    }, [])
  );


const eliminarRegistro = (id: number) => {
    Alert.alert(
      "Confirmar eliminación",
      `¿Deseas eliminar el registro #${id}?`,
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Eliminar",
          style: "destructive",
          onPress: async () => {
            try {
              await db.runAsync('DELETE FROM listado WHERE id = ?', [id]);
              Alert.alert("Éxito", "El elemento ha sido eliminado.");
              // Refrescar la lista de nuevo
              obtenerListado();
            } catch (error) {
              console.error("Error al eliminar el registro:", error);
              Alert.alert("Error", "No se pudo eliminar el elemento.");
            }
          },
        },
      ]
    );
  };

//-----------------------
const renderItem = ({ item }: { item: ItemListado }) => (
    <View style={styles.statsContainer}>
      <View style={styles.statBoxBOE}>
        <Text style={styles.statEtiquetaL}>
          Lote / Item: <Text style={styles.statValor}>{item.lote} - {item.item}</Text>
        </Text>
        <Text style={styles.statEtiquetaL}>
          Tipo: <Text style={styles.statValor}>{item.tipo ?? 'N/A'}</Text>
        </Text>
        <Text style={styles.statEtiquetaL}>
          Transporte: <Text style={styles.statValor}>{item.transporte ?? 'N/A'}</Text>
        </Text>
        <Text style={styles.statEtiquetaL}>
          Caja: <Text style={styles.statValor}>{item.caja ?? 'N/A'}</Text>
        </Text>
        <Text style={styles.statEtiquetaL}>
          Papel: <Text style={styles.statValor}>{item.papel ?? 'N/A'}</Text>
        </Text>
      </View>

      <View style={styles.statBoxBOI}>
        <TouchableOpacity 
          activeOpacity={0.6}
          onPress={() => eliminarRegistro(item.id)} //aqui agarra el id
        >
          <Image
            source={require('@/assets/images/delete.webp')}
            style={styles.imagendelete}
          />
        </TouchableOpacity>
      </View>
    </View>
  );
//-----------------------


//-----------------------------termina y guarda en excel---------------------------------------
const confirmarYGuardar = () => {
    Alert.alert(
      'ATENCIÓN',
      '¿Deseas guardar los datos?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Aceptar',
          onPress: async () => {
            await exportarListadoAExcel(db, numListado);
            router.push('/');
          },
        },
      ]
    );
  };
  //-----------------------------termina y guarda en excel---------------------------------------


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
        <ThemedText type="title">Listado #{numListado}</ThemedText>
      </ThemedView>

    <View style={styles.statsContainer}>

<TouchableOpacity onPress={nuevo} activeOpacity={0.7}>
  <View style={styles.statBox}>
    <View style={styles.textoContainer} />
    <Image
      source={require('@/assets/images/mas.png')} 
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
    </Pressable>
</View>
{/*
---------------------cuenta cuantos hay por zona area y pasillo--------------------------------------------
*/}
      <View style={styles.statsContainer}>
        <View style={styles.statBoxBOA}>
          <Text style={styles.statNumero}>{numArea}</Text> 
          <Text style={styles.statEtiqueta}>En bodega</Text>
          <Text style={styles.statEtiqueta}>{area}</Text>
        </View>
        <View style={styles.statBoxBOA}>
          <Text style={styles.statNumero}>{numZona}</Text>
          <Text style={styles.statEtiqueta}>En area</Text>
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

{/*
      <View style={styles.statsContainer}>
        <View style={styles.statBoxBOE}>
          <Text style={styles.statEtiquetaL}>Tipo: </Text>
          <Text style={styles.statEtiquetaL}>Transporte: </Text>
          <Text style={styles.statEtiquetaL}>Caja: </Text>
          <Text style={styles.statEtiquetaL}>papel: </Text>
        </View>

        <View style={styles.statBoxBOI}>
   //        value = item.id para eliminar solo el seleccionado 
              <Image
      source={require('@/assets/images/delete.webp')} 
      style={styles.imagendelete}
    />
        </View>
      </View>

      */}

 <View style={styles.contenedorSecundario}>
        {/* Renderizado mediante .map() sin FlatList */}
        {registros.length === 0 ? (
          <Text style={styles.emptyText}>No hay elementos registrados aún.</Text>
        ) : (
          registros.map((item) => (
            <View key={item.id} style={styles.statsContainer}>
              <View style={styles.statBoxBOE}>
                <Text style={styles.statEtiquetaL}>
                  Lote:<Text style={styles.statValor}>{item.lote}</Text>
                </Text>
                <Text style={styles.statEtiquetaL}>Item:<Text style={styles.statValor}>{item.item ?? 'N/A'}</Text>
                </Text>
                <Text style={styles.statEtiquetaL}>
                  Tipo: <Text style={styles.statValor}>{item.tipo ?? 'N/A'}</Text>
                </Text>
{/*                
                <Text style={styles.statEtiquetaL}>
                  Transporte: <Text style={styles.statValor}>{item.transporte ?? 'N/A'}</Text>
                </Text>
                <Text style={styles.statEtiquetaL}>
                  Caja: <Text style={styles.statValor}>{item.caja ?? 'N/A'}</Text>
                </Text>
*/}          
                <Text style={styles.statEtiquetaL}>
                  Papel: <Text style={styles.statValor}>{item.papel ?? 'N/A'}</Text>
                </Text>
              </View>

              {/* Botón de eliminación con el ID correspondiente */}
              <View style={styles.statBoxBOI}>
                <TouchableOpacity 
                  activeOpacity={0.6}
                  onPress={() => eliminarRegistro(item.id)}
                >
                  <Image
                    source={require('@/assets/images/delete.webp')}
                    style={styles.imagendelete}
                  />
                </TouchableOpacity>
              </View>
            </View>
          ))
        )}
      </View>





{/*
-----------------------------------------------------------------


<View style={styles.statsContainer}>
{inventario.length > 0 ? (
  
  inventario.map((column) => (
    <View key={column.id} style={styles.statsContainer}>
      <View style={styles.statBoxG}>
        <Text style={styles.statEtiqueta}>Lote: {column.lote}</Text>
        <Text style={styles.statEtiqueta}>Kg: {column.kilos}</Text>
        <Text style={styles.statEtiqueta}>Ref: {column.referencia}</Text>
        <Text style={styles.statEtiqueta}>Item: {column.item}</Text>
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
  }>
        <Text style={styles.statNumero}>Estado</Text>
        <Text style={styles.statEtiqueta}>{column.estatus}</Text>
      </View>
    </View>
  ))
) : (
  <Text style={styles.textoVacio}>No hay rollos en ese lugar</Text>

  
)}
    </View>   
       
*/}
        <View style={styles.statBoxV}>
          <Text style={styles.statNumero}>{registrados}</Text>
          <Text style={styles.statEtiqueta}>Registrados</Text>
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
    color: '#888',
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
    backgroundColor: '#eeecec',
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
    alignItems: 'center',        
    justifyContent: 'space-between', 
    width: 100,                   
    height: 100,                
 //   resizeMode: 'contain',
  },
  imagendelete: {
  alignItems: 'center',   
  justifyContent: 'center',   // Centra verticalmente el texto/imágenes internos     
  width: 50,                   
  height: 50,           
 //   resizeMode: 'contain',
  },
statBox: {
    flex: 1,   //estira todo
    flexDirection: 'row',        
    alignItems: 'center',        
    justifyContent: 'center', 
    backgroundColor: '#1db91d',
    borderRadius: 10,
    paddingVertical: 16,
    paddingHorizontal: 10,
    marginHorizontal: 8,
  },
  textoContainer: {
    flex: 1,                    
    paddingRight: 1,           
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
    statBoxBOE: { //cuando se actualiza un campo del inventario
    flex: 3,
    backgroundColor: '#6969cd',
    paddingHorizontal: 50,
    borderRadius: 10,
   // alignItems: 'center',
    marginHorizontal: 6,
    height : 120,
    width: 100,  
  },
    statBoxBOI: { //cuando se actualiza un campo del inventario
    flex: 1,
    backgroundColor: '#c93636',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    marginHorizontal: 6,
    height : 80,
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
    statEtiquetaL: {
    fontSize: 12,
    color: '#dfdfe7',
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
  listContainer: {
    paddingBottom: 20,
  },
  statValor: {
    fontWeight: 'normal',
    color: '#1e0e96',
  },
  emptyText: {
    textAlign: 'center',
    marginTop: 40,
    fontSize: 16,
    color: '#888',
  },
contenedorSecundario: {
    padding: 5,
  },
});
