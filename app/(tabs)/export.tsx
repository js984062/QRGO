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
  estiba: string;
  nivel: string;
}

export default function TabThreeScreen() {
//----------------------botones para bodega / area--------------------------
    // valor = lo que debe decir el la columna
  const opcionesArea = [
    { id: 'e1', titulo: 'B1', valor: 'B1' },
    { id: 'e2', titulo: 'B2', valor: 'B2' },
    { id: 'e3', titulo: 'B3', valor: 'B3' },
    { id: 'e4', titulo: 'B4', valor: 'B4' },
    { id: 'e5', titulo: 'M1Y2', valor: 'MAQ 1 Y 2' },
    { id: 'e6', titulo: 'M1', valor: 'M1' },
    { id: 'e7', titulo: 'M2', valor: 'M2' },
    { id: 'e8', titulo: 'M3', valor: 'M3' },
    { id: 'e9', titulo: 'M4', valor: 'M4' },
    { id: 'e10', titulo: 'ACAB', valor: 'ACAB' },
    { id: 'e11', titulo: 'CONV', valor: 'CONV' },
    { id: 'e12', titulo: 'L24', valor: 'LOTE 24' },
    { id: 'e13', titulo: 'CEDIS', valor: 'CEDIS' },
    { id: 'e14', titulo: 'ADNA', valor: 'ADUANA' },
  ];
  //----------------------botones para bodega / area--------------------------
  //----------------------botones para zona--------------------------
  const opcionesZona = [
    { id: 'z1', titulo: '1', valor: '1' },
    { id: 'z2', titulo: '2', valor: '2' },
    { id: 'z3', titulo: '3', valor: '3' },
    { id: 'z4', titulo: '4', valor: '4' },
    { id: 'z5', titulo: 'PAS', valor: 'PASILLO' },
    { id: 'z6', titulo: 'C', valor: 'CUARENTENA' },
    { id: 'z7', titulo: 'ADNA', valor: 'ADUANA' },
    { id: 'z8', titulo: 'F', valor: 'TRANSITORIO' },
    { id: 'z9', titulo: 'N/A', valor: 'N/A' },
  ];
    //----------------------botones para zona--------------------------
  //----------------------botones para pasillo--------------------------
  const opcionesPasillo = [
    { id: 'p1', titulo: '1', valor: '1' },
    { id: 'p2', titulo: '2', valor: '2' },
    { id: 'p3', titulo: '3', valor: '3' },
    { id: 'p4', titulo: '4', valor: '4' },
    { id: 'p5', titulo: '5', valor: '5' },
    { id: 'p6', titulo: '6', valor: '6' },
    { id: 'p7', titulo: '7', valor: '7' },
    { id: 'p8', titulo: '8', valor: '8' },
    { id: 'p9', titulo: '9', valor: '9' },
    { id: 'p10', titulo: '10', valor: '10' },
    { id: 'p11', titulo: '11', valor: '11' },
    { id: 'p12', titulo: '12', valor: '12' },
    { id: 'p13', titulo: '13', valor: '13' },
    { id: 'p14', titulo: '14', valor: '14' },
    { id: 'p15', titulo: '15', valor: '15' },
    { id: 'p16', titulo: '16', valor: '16' },
    { id: 'p17', titulo: '17', valor: '17' },
    { id: 'p18', titulo: '18', valor: '18' },
    { id: 'p19', titulo: '19', valor: '19' },
    { id: 'p20', titulo: '20', valor: '20' },
    { id: 'p21', titulo: '21', valor: '21' },
    { id: 'p22', titulo: '22', valor: '22' },
    { id: 'p23', titulo: '23', valor: '23' },
    { id: 'p24', titulo: '24', valor: '24' },
    { id: 'p25', titulo: '25', valor: '25' },
    { id: 'p26', titulo: '26', valor: '26' },
    { id: 'p27', titulo: '27', valor: '27' },
  ];
  //----------------------botones para pasillo--------------------------
    //----------------------botones para estiba--------------------------
  const opcionesEstiba = [
    { id: 'y1', titulo: '1', valor: '1' },
    { id: 'y2', titulo: '2', valor: '2' },
    { id: 'y3', titulo: '3', valor: '3' },
    { id: 'y4', titulo: '4', valor: '4' },
    { id: 'y5', titulo: '5', valor: '5' },
    { id: 'y6', titulo: '6', valor: '6' },
    { id: 'y7', titulo: '7', valor: '7' },
    { id: 'y8', titulo: '8', valor: '8' },
    { id: 'y9', titulo: '9', valor: '9' },
    { id: 'y10', titulo: '10', valor: '10' },
    { id: 'y11', titulo: '11', valor: '11' },
    { id: 'y12', titulo: '12', valor: '12' },
    { id: 'y13', titulo: '13', valor: '13' },
    { id: 'y14', titulo: '14', valor: '14' },
    { id: 'y15', titulo: '15', valor: '15' },
  ];
    //----------------------botones para estiba--------------------------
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
    estiba?: string;
    busqueda?: string;
    nivel?: string;
  }>();

  const [texto, setTexto] = useState(params.busqueda ?? ''); //trae lo de explore

  const router = useRouter(); //para cambiar de pantallas

  //es igual a lo que trae de la otra pantalla si no, la primera opcion
const [filtros, setFiltros] = useState<FiltrosState>({
    area: params.area ?? 'B1', 
    zona: params.zona ?? '1',
    pasillo: params.pasillo ?? '1',
    estiba: params.estiba ?? '1',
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
        estiba: filtros.estiba,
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
        <ThemedText type="title">Area</ThemedText>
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
              <ThemedText type="title">Estiba</ThemedText>
            </ThemedView>
      
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.scrollFila}>
              {opcionesEstiba.map((item) => (
                <TouchableOpacity
                  key={item.id}
                  style={[
                    styles.cardBoton,
                    filtros.nivel === item.valor && styles.botonActivo,
                  ]}
                  onPress={() => cambiarFiltro('estiba', item.valor)}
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
             <Text style={styles.textoLectura}>L: lote      B: bodega      A: area      P: pasillo</Text>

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