import ParallaxScrollView from '@/components/parallax-scroll-view';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useRef, useState } from 'react';
import { Button, Modal } from 'react-native';

import {
  Alert,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';

interface FiltrosState {
  area: string;
  zona: string;
  pasillo: string;
  numListado: string;
  tipoList: string;
}

export default function Tabagregar() {
  const router = useRouter();
  const db = useSQLiteContext();
  const inputScannerRef = useRef<TextInput>(null);


  //opciones listado
    const opcionesListado = [
    { id: 'l1', titulo: 'Libre', valor: 'listadoLibre' },
    { id: 'l2', titulo: 'Por item', valor: 'listItem' },
    { id: 'l3', titulo: 'Item y Ref', valor: 'listItemR' },
  ];

  // Opciones de tipo 
  const opciones = [
    { id: 'e1', titulo: 'Salida', valor: 'Salida' },
    { id: 'e2', titulo: 'Reproceso', valor: 'Reproceso' },
    { id: 'e3', titulo: 'Transferencia', valor: 'Transferencia' },
    { id: 'e4', titulo: 'Entrada', valor: 'Entrada' },
  ];

  // Parámetros recibidos de la navegación
  const params = useLocalSearchParams<{
    area?: string;
    zona?: string;
    pasillo?: string;
    busqueda?: string;
    numListado?: string;
    tipoList?: string;
  }>();

  const numListadoActual = params.numListado ?? 'N/A';

  const li = `Listado_${numListadoActual}`; 
console.log(`listado = ${li}`);

  // valores de los Filtros y Opciones
  const [filtros, setFiltros] = useState<FiltrosState>({
    area: params.area ?? 'bodega 1',
    zona: params.zona ?? '1',
    pasillo: params.pasillo ?? 'pasillo 1',
    numListado: numListadoActual,
    tipoList: params.tipoList ?? 'listItemR',
  });

  // 2. Estado para el Escáner (Captura rápida)
  const [cadenaQR, setCadenaQR] = useState('');

  // 3. Estados para los datos del QR (Bloqueados / ReadOnly)
  const [lote, setLote] = useState('');
  const [kilos, setKilos] = useState('');
  const [referencia, setReferencia] = useState('');
  const [item, setItem] = useState('');
  const [nombrePapel, setNombrePapel] = useState(''); //papel en el qr (prioridad)

  // 4. Estados para los campos manuales
  const [transporte, setTransporte] = useState('');
  const [caja, setCaja] = useState('');
  const [papel, setPapel] = useState(''); //papel campo manual
  const [destino, setDestino] = useState('');

  // Función para actualizar los botones de tipo/área
  const cambiarFiltro = (categoria: keyof FiltrosState, valor: string) => {
    setFiltros((prev) => ({
      ...prev,
      [categoria]: valor
    }));
  };

  //-------------
const [permission, requestPermission] = useCameraPermissions();
const [modalVisible, setModalVisible] = useState(false);
const [escaneado, setEscaneado] = useState(false);

const alEscanearCodigo = ({ data }: { data: string }) => {
  if (escaneado) return; // Evita escaneos múltiples por segundo
  setEscaneado(true);

  setCadenaQR(data);
  const partes = data.split('|');

  if (partes.length >= 4) { 
    setLote(partes[0].trim());
    setKilos(partes[1].trim());
    setReferencia(partes[2].trim());
    setItem(partes[3].trim());
    setNombrePapel(partes[4]?.trim() ?? '');
    Alert.alert("Éxito", "Código QR leído correctamente.");
  } else {
    Alert.alert("Atención", "El código QR no cumple con el formato esperado (4 datos separados por '|').");
  }

  // Cierra el modal de la cámara automáticamente
  setModalVisible(false);
};

const abrirCamara = async () => {
  if (!permission?.granted) {
    const respuesta = await requestPermission();
    if (!respuesta.granted) {
      Alert.alert("Permiso Denegado", "Se requiere permiso de cámara para escanear los códigos QR.");
      return;
    }
  }
  setEscaneado(false);
  setModalVisible(true);
};
  //--------------

  
 // abrir camara y tomar cadena completa
  const manejarEscaneo = (texto: string) => {
    setCadenaQR(texto);
    const partes = texto.split('|');

    // Si el QR tiene los 4 componentes separados por '|'
    if (partes.length >= 4) {
      setLote(partes[0].trim());
      setKilos(partes[1].trim());
      setReferencia(partes[2].trim());
      setItem(partes[3].trim());
      setNombrePapel(partes[4]?.trim() ?? '');
    }
  };



  const confirmarYGuardar = async () => {
  // 1. Validar que el lote no esté vacío
  if (!lote || lote.trim() === '') {
    Alert.alert("Atención", "Debe escanear un código QR válido antes de continuar.");
    return;
  }

  try {

 
// ------------------ Tipo de listado -----------------------------------------------
switch (filtros.zona) {
  case 'listadoLibre':
    break; //continua

  case 'listItem': {
    const primerRegistro = await db.getFirstAsync<{ item: string }>(
      'SELECT item FROM listado ORDER BY id ASC LIMIT 1;'
    );

    // Si ya existe al menos un registro, validamos que los nuevos coincidan con el primero
    if (primerRegistro) {
      if (primerRegistro.item !== item) {
        Alert.alert(
          "Item no permitido",
          `El item "${item}" no coincide con el item del listado ("${primerRegistro.item}").`
        );
        return;
      }
    }
    break;
  }

  case 'listItemR': {
    const primerRegistro = await db.getFirstAsync<{ item: string; referencia: string }>(
      'SELECT item, referencia FROM listado ORDER BY id ASC LIMIT 1;'
    );

    if (primerRegistro) {
      if (primerRegistro.item !== item || primerRegistro.referencia !== referencia) {
        Alert.alert(
          "Item y Referencia no permitidos",
          `El item "${item}" o referencia "${referencia}" no coinciden con el listado asignado.`
        );
        return;
      }
    }
    break;
  }

  default:
    break; //queda libre
}
// ----------------------------------------------------------------------------------//------------------tipo de listado-----------------------------------------------

    //si ya esta ese lote
    const resultado = await db.getFirstAsync<{ total: number }>(
      'SELECT COUNT(*) as total FROM listado WHERE lote = ?;',
      [lote]
    );
    if (resultado && resultado.total > 0) {
      Alert.alert(
        "Lote Duplicado",
        `El lote "${lote}" ya fue ingresado previamente en este listado.`
      );
      return;
    }

    console.log(`partes 4 ${nombrePapel}`); //tiene prioridad
    console.log(`papel ${papel}`);

    const ahora = new Date();
    const anio = ahora.getFullYear();
    const mes = String(ahora.getMonth() + 1).padStart(2, '0');
    const dia = String(ahora.getDate()).padStart(2, '0');
    const horas = String(ahora.getHours()).padStart(2, '0');
    const minutos = String(ahora.getMinutes()).padStart(2, '0');
    const segundos = String(ahora.getSeconds()).padStart(2, '0');

    const fecha = `${dia}/${mes}/${anio}-${horas}:${minutos}:${segundos}`;

    if(nombrePapel?.trim()){ //si el nombrePapel tiene algo

          await db.runAsync(
      `INSERT INTO listado (lote, kilos, referencia, item, tipo, area, zona, pasillo, fecha, usuario, transporte, caja, papel, destino, listado)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        lote,
        kilos,
        referencia,
        item,
        filtros.area, 
        params.area ?? '',
        params.zona ?? '',
        params.pasillo ?? '',
        fecha,
        params.busqueda ?? '',
        transporte,
        caja,
        nombrePapel,
        destino,
        li,
      ]
    );

    } else {

          await db.runAsync(
      `INSERT INTO listado (lote, kilos, referencia, item, tipo, area, zona, pasillo, fecha, usuario, transporte, caja, papel, destino, listado)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        lote,
        kilos,
        referencia,
        item,
        filtros.area, 
        params.area ?? '',
        params.zona ?? '',
        params.pasillo ?? '',
        fecha,
        params.busqueda ?? '',
        transporte,
        caja,
        papel,
        destino,
        li,
      ]
    );

      
    }



    Alert.alert("Éxito", "Elemento ingresado al listado correctamente.");

    // 5. Limpiar solo los campos específicos para un nuevo escaneo
    setCadenaQR('');
    setLote('');
    setKilos('');
    setReferencia('');
    setItem('');
    setNombrePapel('');

    inputScannerRef.current?.focus();

  } catch (error) {
    console.error("Error al guardar elemento en listado:", error);
    Alert.alert("Error", "No se pudo registrar el elemento.");
  }
};;

const activo = kilos.includes('.') || !(kilos.includes('.'));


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
        <ThemedText type="title">Listado #{numListadoActual}</ThemedText>
      </ThemedView>

      {/* Métricas / Información del contexto */}
      <View style={styles.statsContainer}>
        <View style={styles.statBoxBOA}>
          <Text style={styles.statEtiqueta}>En bodega:</Text>
          <Text style={styles.statValor}>{params.area ?? '-'}</Text>
        </View>
        <View style={styles.statBoxBOA}>
          <Text style={styles.statEtiqueta}>En Area:</Text>
          <Text style={styles.statValor}>{params.zona ?? '-'}</Text>
        </View>
        <View style={styles.statBoxBOA}>
          <Text style={styles.statEtiqueta}>En pasillo:</Text>
          <Text style={styles.statValor}>{params.pasillo ?? '-'}</Text>
        </View>
      </View>

      <Text style={styles.subtituloSeccion}>Movimiento</Text>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.scrollFila}>
        {opciones.map((itemOpcion) => (
          <TouchableOpacity
            key={itemOpcion.id}
            style={[
              styles.cardBoton,
              filtros.area === itemOpcion.valor && styles.botonActivo,
            ]}
            onPress={() => cambiarFiltro('area', itemOpcion.valor)}
          >
            <Text style={styles.textoBoton}>{itemOpcion.titulo}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

            <Text style={styles.subtituloSeccion}>Tipo de listado</Text>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.scrollFila}>
        {opcionesListado.map((itemOpcion) => (
          <TouchableOpacity
            key={itemOpcion.id}
            style={[
              styles.cardBoton,
              filtros.zona === itemOpcion.valor && styles.botonActivo,
            ]}
            onPress={() => cambiarFiltro('zona', itemOpcion.valor)}
          >
            <Text style={styles.textoBoton}>{itemOpcion.titulo}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <Text style={styles.subtituloSeccion}>Escaneo de Código QR</Text>

<TouchableOpacity 
  style={styles.botonCamara} 
  onPress={abrirCamara}
>
  <Text style={styles.textoBotonCamara}>Abrir Cámara para Escanear</Text>
</TouchableOpacity>

{/* Muestra la cadena escaneada si ya existe una */}
{cadenaQR ? (
  <Text style={styles.textoLectura}>Última lectura: {cadenaQR}</Text>
) : null}

{/* MODAL DE LA CÁMARA */}
<Modal
  visible={modalVisible}
  animationType="slide"
  onRequestClose={() => setModalVisible(false)}
>
  <View style={styles.modalCamaraContainer}>
    <CameraView
      style={StyleSheet.absoluteFill}
      facing="back"
      barcodeScannerSettings={{
        barcodeTypes: ["qr"],
      }}
      onBarcodeScanned={escaneado ? undefined : alEscanearCodigo}
    />

    {/* Botón flotante para cancelar/cerrar la cámara */}
    <View style={styles.botonCerrarModal}>
      <Button title="Cancelar" color="#ff4444" onPress={() => setModalVisible(false)} />
    </View>
  </View>
</Modal>


      <Text style={styles.subtituloSeccion}>Escaneo de Código QR</Text>
      <TextInput
        ref={inputScannerRef}
        style={styles.inputScanner}
        placeholder="Esperando escaneo"
        placeholderTextColor="#888"
        value={cadenaQR}
        autoFocus={true}
        onChangeText={manejarEscaneo}
        showSoftInputOnFocus={true} // Evita que se abra el teclado en pantalla en terminales Android
      />
    

      {/* CAMPOS DEL QR (SOLO LECTURA) */}
      <Text style={styles.subtituloSeccion}>Datos Escaneados (Solo Lectura)</Text>
      <View style={styles.grupoQR}>
        <TextInput style={[styles.input, styles.inputBloqueado]} value={lote} editable={false}  placeholder="Lote" placeholderTextColor="#aaa" /> 
        <TextInput style={[styles.input, styles.inputBloqueado]} value={kilos} editable={!activo} placeholder="Kilos" placeholderTextColor="#aaa" />
        <TextInput style={[styles.input, styles.inputBloqueado]} value={referencia} editable={false} placeholder="Referencia" placeholderTextColor="#aaa" />
        <TextInput style={[styles.input, styles.inputBloqueado]} value={item} editable={false} placeholder="Item" placeholderTextColor="#aaa" />
        <TextInput style={[styles.input, styles.inputBloqueado]} value={nombrePapel} editable={false} placeholder="nombre del papel (opcional)" placeholderTextColor="#aaa" />
      </View>

      {/* CAMPOS DE ENTRADA MANUAL */}
      <Text style={styles.subtituloSeccion}>Campos Manuales</Text>
      <TextInput
        style={styles.input}
        placeholder="Transporte"
        placeholderTextColor="#888"
        value={transporte}
        onChangeText={setTransporte}
      />

      <TextInput
        style={styles.input}
        placeholder="Caja"
        placeholderTextColor="#888"
        value={caja}
        onChangeText={setCaja}
      />
{/*}
      <TextInput
        style={styles.input}
        placeholder="Papel"
        placeholderTextColor="#888"
        value={papel}
        onChangeText={setPapel}
      />
*/}
        {!nombrePapel?.trim() ? ( 
          <TextInput
        style={styles.input}
        placeholder="Papel"
        placeholderTextColor="#888"
        value={papel}
        onChangeText={setPapel}
      />
        ) : (
          <TextInput style={[styles.input, styles.inputBloqueado]} value={nombrePapel} editable={false} placeholder="nombre del papel (opcional)" placeholderTextColor="#aaa" />
        )}


            <TextInput
        style={styles.input}
        placeholder="Destino"
        placeholderTextColor="#888"
        value={destino}
        onChangeText={setDestino}
      />



      {/* insert */}
      <View style={styles.accionesContainer}>
        <TouchableOpacity 
        disabled={!activo} //true apaga, false activa
          style={[
    styles.botonPrimario, 
    !activo && { opacity: 0.5 } //desactivado
  ]}
          activeOpacity={0.8} 
          onPress={confirmarYGuardar}
        >
          <Text style={styles.textoBotonPrimario}>Ingresar elemento</Text>
        </TouchableOpacity>
      </View>

    </ParallaxScrollView>
  );
}

const styles = StyleSheet.create({
  reactLogo: {
    height: 250,
    width: 230,
    bottom: 0,
    top: 0,
    left: 0,
    position: 'absolute', 
  },
  titleContainer: {
    padding: 10,
    alignItems: 'center',
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginVertical: 10,
  },
  statBoxBOA: {
    flex: 1,
    alignItems: 'center',
    padding: 8,
    backgroundColor: '#f0f0f5',
    marginHorizontal: 4,
    borderRadius: 8,
  },
  statEtiqueta: {
    fontSize: 12,
    color: '#666',
  },
  statValor: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#1e0e96',
  },
  scrollFila: {
    marginVertical: 10,
  },
  cardBoton: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: '#e0e0e0',
    borderRadius: 20,
    marginRight: 8,
  },
  botonActivo: {
    backgroundColor: '#1e0e96',
  },
  textoBoton: {
    color: '#333',
    fontWeight: '600',
  },
  subtituloSeccion: {
    fontSize: 14,
    fontWeight: 'bold',
    marginTop: 12,
    marginBottom: 6,
    color: '#444',
  },
  inputScanner: {
    borderWidth: 2,
    borderColor: '#1e0e96',
    backgroundColor: '#eef2ff',
    padding: 12,
    borderRadius: 8,
    marginBottom: 10,
    fontSize: 16,
    fontWeight: 'bold',
  },
  grupoQR: {
    gap: 6,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    padding: 12,
    borderRadius: 8,
    marginBottom: 8,
    backgroundColor: '#fff',
    fontSize: 15,
  },
  inputBloqueado: {
    backgroundColor: '#e9ecef',
    borderColor: '#ced4da',
    color: '#495057',
  },
  accionesContainer: {
    marginTop: 20,
    marginBottom: 40,
  },
  botonPrimario: {
    backgroundColor: '#1e0e96',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  textoBotonPrimario: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  botonCamara: {
    backgroundColor: '#1e0e96',
    padding: 14,
    borderRadius: 8,
    alignItems: 'center',
    marginVertical: 8,
  },
  textoBotonCamara: {
    color: '#ffffff',
    fontWeight: 'bold',
    fontSize: 16,
  },
  textoLectura: {
    fontSize: 12,
    color: '#555',
    marginBottom: 8,
    fontStyle: 'italic',
  },
  modalCamaraContainer: {
    flex: 1,
    backgroundColor: '#000',
    justifyContent: 'flex-end',
  },
  botonCerrarModal: {
    padding: 20,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
  },
});