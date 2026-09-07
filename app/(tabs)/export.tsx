import ParallaxScrollView from '@/components/parallax-scroll-view';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { Image, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';

//var globales
interface FiltrosState {
  area: string;
  zona: string;
  pasillo: string;
  nivel: string;
}

export default function TabThreeScreen() {
//----------------------botones para bodega / area--------------------------
    // valor = lo que debe decir el la columna
  const opcionesArea = [
    { id: 'e1', titulo: 'B1', valor: 'bodega 1' },
    { id: 'e2', titulo: 'B2', valor: 'bodega 2' },
    { id: 'e3', titulo: 'B3', valor: 'bodega 3' },
    { id: 'e4', titulo: 'B4', valor: 'bodega 4' },
    { id: 'e5', titulo: 'M3', valor: 'maquina 3' },
    { id: 'e6', titulo: 'C', valor: 'calidad' },
    { id: 'e7', titulo: 'E', valor: 'embarque' },
    { id: 'e8', titulo: 'T', valor: 'trafico' },
    { id: 'e9', titulo: 'D', valor: 'cedis' },
    { id: 'e10', titulo: 'M', valor: 'maquilas' },
  ];
  //----------------------botones para bodega / area--------------------------
  //----------------------botones para zona--------------------------
  const opcionesZona = [
    { id: 'z1', titulo: '1', valor: '1' },
    { id: 'z2', titulo: '2', valor: '2' },
    { id: 'z3', titulo: '3', valor: '3' },
    { id: 'z4', titulo: '4', valor: '4' },
    { id: 'z5', titulo: 'Tri', valor: 'aduanas' },
    { id: 'z6', titulo: 'C', valor: 'cuarentena' },
    { id: 'z7', titulo: 'AC', valor: 'acabado' },
    { id: 'z8', titulo: 'T', valor: 'transito' },
    { id: 'z9', titulo: 'P', valor: 'pasillo' },
    { id: 'z10', titulo: 'AD', valor: 'aduanas' },
  ];
    //----------------------botones para zona--------------------------
  //----------------------botones para pasillo--------------------------
  const opcionesPasillo = [
    { id: 'p1', titulo: '1', valor: 'pasillo 1' },
    { id: 'p2', titulo: '2', valor: 'pasillo 2' },
    { id: 'p3', titulo: '3', valor: 'pasillo 3' },
    { id: 'p4', titulo: '4', valor: 'pasillo 4' },
    { id: 'p5', titulo: '5', valor: 'pasillo 5' },
    { id: 'p6', titulo: '6', valor: 'pasillo 6' },
    { id: 'p7', titulo: '7', valor: 'pasillo 7' },
    { id: 'p8', titulo: '8', valor: 'pasillo 8' },
    { id: 'p9', titulo: '9', valor: 'pasillo 9' },
    { id: 'p10', titulo: '10', valor: 'pasillo 10' },
    { id: 'p11', titulo: '11', valor: 'pasillo 11' },
    { id: 'p12', titulo: '12', valor: 'pasillo 12' },
    { id: 'p13', titulo: '13', valor: 'pasillo 13' },
    { id: 'p14', titulo: '14', valor: 'pasillo 14' },
    { id: 'p15', titulo: '15', valor: 'pasillo 15' },
    { id: 'p16', titulo: '16', valor: 'pasillo 16' },
    { id: 'p17', titulo: '17', valor: 'pasillo 17' },
    { id: 'p18', titulo: '18', valor: 'pasillo 18' },
    { id: 'p19', titulo: '19', valor: 'pasillo 19' },
    { id: 'p20', titulo: '20', valor: 'pasillo 20' },
    { id: 'p21', titulo: '21', valor: 'pasillo 21' },
    { id: 'p22', titulo: '22', valor: 'pasillo 22' },
  ];
  //----------------------botones para pasillo--------------------------
    //----------------------botones para Nivel-------------------------
  const opcionesNivel = [
    { id: 'x1', titulo: 'L', valor: 'procesarCadenaQR' },
    { id: 'x2', titulo: 'LB', valor: 'procesarCadenaQRLB' },
    { id: 'x3', titulo: 'LBZP', valor: 'procesarCadenaQRLBZP' },
  ];
    //----------------------botones para Nivel--------------------------

  //trae lo de explore.tsx 
  const params = useLocalSearchParams<{ 
    area?: string;
    zona?: string;
    pasillo?: string;
    busqueda?: string;
    nivel?: string;
  }>();

  const [texto, setTexto] = useState(params.busqueda ?? ''); //trae lo de explore

  const router = useRouter(); //para cambiar de pantallas

  //es igual a lo que trae de la otra pantalla si no, la primera opcion
const [filtros, setFiltros] = useState<FiltrosState>({
    area: params.area ?? 'bodega 1', 
    zona: params.zona ?? '1',
    pasillo: params.pasillo ?? 'pasillo 1',
    nivel: params.nivel ?? 'procesarCadenaQR',
  });

  //al seleccionar botones, que mantenga los que no se estan cambiando
  const cambiarFiltro = (categoria: keyof FiltrosState, valor: string) => {
    setFiltros((prev) => ({
      ...prev,           // deja los valores de las otras filas
      [categoria]: valor // Actualiza solo la presionada
    }));
  };

  //cuando se va a la pantalla explore le envia los valores de los bottones
  const handleSalir = () => {
    router.push({
      pathname: '/explore',
      params: {
        area: filtros.area,
        zona: filtros.zona,
        pasillo: filtros.pasillo,
        busqueda: texto,
        nivel: filtros.nivel,
      },
    });
  };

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
        <ThemedText type="title">Ubicacion</ThemedText>
      </ThemedView>

          <View style={styles.container}>
      <TextInput
        style={styles.input}
        placeholder="Nombre del usuario"
        value={texto}
        onChangeText={setTexto}
      />
    </View>

      <ThemedView style={styles.titleContainer}>
        <ThemedText type="title">Bodega</ThemedText>
      </ThemedView>


      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.scrollFila}>
        {opcionesArea.map((item) => (
          <TouchableOpacity
            key={item.id}
            style={[
              styles.cardBoton,
              filtros.area === item.valor && styles.botonActivo,
            ]}
            onPress={() => cambiarFiltro('area', item.valor)}
          >
            <Text style={styles.textoBoton}>{item.titulo}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <ThemedView style={styles.titleContainer}>
        <ThemedText type="title">Zona</ThemedText>
      </ThemedView>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.scrollFila}>
        {opcionesZona.map((item) => (
          <TouchableOpacity
            key={item.id}
            style={[
              styles.cardBoton,
              filtros.zona === item.valor && styles.botonActivo,
            ]}
            onPress={() => cambiarFiltro('zona', item.valor)}
          >
            <Text style={styles.textoBoton}>{item.titulo}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <ThemedView style={styles.titleContainer}>
        <ThemedText type="title">Pasillo</ThemedText>
      </ThemedView>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.scrollFila}>
        {opcionesPasillo.map((item) => (
          <TouchableOpacity
            key={item.id}
            style={[
              styles.cardBoton,
              filtros.pasillo === item.valor && styles.botonActivo,
            ]}
            onPress={() => cambiarFiltro('pasillo', item.valor)}
          >
            <Text style={styles.textoBoton}>{item.titulo}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

                  <ThemedView style={styles.titleContainer}>
              <ThemedText type="title">Comparación</ThemedText>
            </ThemedView>
      
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.scrollFila}>
              {opcionesNivel.map((item) => (
                <TouchableOpacity
                  key={item.id}
                  style={[
                    styles.cardBoton,
                    filtros.nivel === item.valor && styles.botonActivo,
                  ]}
                  onPress={() => cambiarFiltro('nivel', item.valor)}
                >
                  <Text style={styles.textoBoton}>{item.titulo}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

             <Text style={styles.textoLectura}>L: lote      B: bodega      Z: zona      P: pasillo</Text>

            <View style={styles.accionesContainer}>
      <TouchableOpacity 
              style={styles.botonPrimario} 
              activeOpacity={0.8}
              onPress={handleSalir} //f
            >
              <Text style={styles.textoBotonPrimario}>Guardar</Text>
            </TouchableOpacity>
            </View>


        </ParallaxScrollView>
  );
}

const styles = StyleSheet.create({
  mainContainer: {
    padding: 15,
  },
  titleContainer: {        
    height: 50, 
  },
  resumenBox: {
    backgroundColor: '#9bc8e8',
    padding: 10,
    borderRadius: 8,
    marginBottom: 15,
  },
  resumenTexto: {
    fontSize: 13,
    color: '#0d47a1',
  },
  bold: {
    fontWeight: 'bold',
  },
  labelFila: {
    fontSize: 15,
    fontWeight: '600',
    marginTop: 10,
    marginBottom: 5,
    color: '#333',
  },
  scrollFila: {
    marginBottom: 10,
  },
  cardBoton: {
    backgroundColor: '#214fc3',
    alignItems: 'center',
    justifyContent: 'center', 
    borderRadius: 8,
    marginRight: 8,
    width: 80,                   
    height: 80, 
        borderColor: '#4867cc',
    borderWidth: 2,
  },
  botonActivo: {
    backgroundColor: '#7d8086',
  },
  textoBoton: {
    color: '#1b1515',
    fontWeight: 'bold',
    fontSize: 15,
  },
    accionesContainer: {
    gap: 10, // Espaciado entre los botones
  },
    textoLectura: {
    fontSize: 12,
    color: '#555',
    marginBottom: 8,
    fontStyle: 'italic',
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
    fontSize: 18,
  },
    container: {
    flex: 1,
    justifyContent: 'center',
    padding: 5,
  },
    input: {
    height: 70,
    borderColor: 'gray',
    borderWidth: 1,
    marginBottom: 8,
    paddingHorizontal: 10,
    borderRadius: 8,
  },
    reactLogo: {
    height: 250,
    width: 230,
    bottom: 0,
    top: 0,
    left: 0,
    position: 'absolute', 
  },
});