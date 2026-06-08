// Importa a barra de status do Expo
import { StatusBar } from 'expo-status-bar';

// Hooks para navegação entre telas
import { useNavigation, useRoute } from '@react-navigation/native';

// Hooks de estado e ciclo de vida
import { useState, useEffect } from 'react';

// Componentes de interface do React Native
import { StyleSheet, Text, View, TextInput, TouchableOpacity, Alert } from 'react-native';

// Componente de seleção (dropdown)
import { Picker } from '@react-native-picker/picker';

import api from '../../api/api';

export default function ProdutoScreenEditar() {
  // Hook para acessar os parâmetros recebidos pela navegação
  const route = useRoute();

  // Hook de navegação
  const navigation = useNavigation();

  // Estados do formulário
  const [idProduto, setIdProduto] = useState(null);
  const [nomeProduto, setNomeProduto] = useState();
  const [valorProduto, setValorProduto] = useState();
  const [categorias, setCategorias] = useState([]);
  const [categoriaId, setCategoriaId] = useState(null);

  function getLista(data) {
    if (Array.isArray(data)) {
      return data;
    }

    if (Array.isArray(data?.$values)) {
      return data.$values;
    }

    if (Array.isArray(data?.dados)) {
      return data.dados;
    }

    if (Array.isArray(data?.data)) {
      return data.data;
    }

    if (Array.isArray(data?.result)) {
      return data.result;
    }

    return [];
  }

  function getIdCategoria(item) {
    return item.Id || item.id || item.idCategoria || item.IdCategoria;
  }

  function getNomeCategoria(item) {
    return item.NomeCategoria || item.nomeCategoria || item.nome || item.Nome;
  }

  // Executa ao montar a tela
  useEffect(() => {
    try {
      const setup = async () => {
        const response = await api.get('/categorias');
        const result = getLista(response.data);

        setCategorias(result);
      }
      setup();
    } catch (error) {
      console.log(error);
      Alert.alert('Ocorreu um erro');
    }
  }, []);

  useEffect(() => {
    if (route.params) {
      setIdProduto(route.params.Id);
      setNomeProduto(route.params.NomeProduto);
      setValorProduto(route.params.Valor ? String(route.params.Valor) : '');
      setCategoriaId(route.params.IdCategoria || route.params.CategoriaId);
    }
  }, [route.params]);

  // Função responsável por salvar o produto
  async function salvar() {

    // Validação do ID
    if (!idProduto || idProduto <= 0) {
      Alert.alert('Atenção', 'Verifique o ID do produto');
      return
    }

    // Validação do nome
    if (!nomeProduto || nomeProduto.trim().length < 3) {
      Alert.alert('Atenção', 'Informe corretamente o nome do produto');
      return
    }

    // Validação da categoria
    if (!categoriaId) {
      Alert.alert('Atenção', 'Selecione uma categoria');
      return
    }

    // Validação do valor
    if (!valorProduto || valorProduto <= 0) {
      Alert.alert('Atenção', 'Informe um valor');
      return;
    }

    try {
      // Atualiza o produto no banco
      await api.put(`/produtos?id=${idProduto}`, {
        id: idProduto,
        idCategoria: categoriaId,
        nome: nomeProduto,
        valor: Number(valorProduto),
     
      });

      // Volta para a tela anterior
      navigation.goBack();
    } catch (error) {
      console.log(error);
      Alert.alert('Erro', 'Não foi possível alterar o produto.');
    }
  }

  return (
    <View style={styles.container}>
      <Text style={styles.titulo}>Editar Produto</Text>
      <StatusBar style="auto" />

      {/* Campo para ID do produto */}
      <TextInput
        value={idProduto ? String(idProduto) : ''}
        onChangeText={(text) => setIdProduto(Number(text))}
        style={styles.input}
      />

      {/* Campo para nome do produto */}
      <TextInput
        placeholder="Digite o nome do produto"
        value={nomeProduto}
        onChangeText={setNomeProduto}
        style={styles.input}
      />

      {/* Campo para valor do produto */}
      <TextInput
        placeholder="Digite valor do produto"
        value={valorProduto}
        style={styles.input}
        keyboardType="numeric"
        onChangeText={(text) => {

          // Remove tudo que não for número ou ponto decimal
          const cleaned = text.replace(/[^0-9.]/g, '');

          // Evita mais de um ponto decimal (ex: 10.5.3)
          const parts = cleaned.split('.');
          if (parts.length > 2) return;

          // Atualiza o estado com valor válido
          setValorProduto(cleaned);
        }}
      />

      {/* Container do seletor de categoria */}
      <View style={styles.pickerContainer}>
        <Picker
          selectedValue={categoriaId}
          onValueChange={(itemValue) => setCategoriaId(itemValue)}
          style={styles.picker}
        >
          {/* Opção padrão */}
          <Picker.Item label='Selecione uma categoria' value={null} />

          {/* Lista dinâmica de categorias */}
          {categorias.map((cat) => (
            <Picker.Item
              key={getIdCategoria(cat)}
              label={getNomeCategoria(cat)}
              value={getIdCategoria(cat)}
            />
          ))}
        </Picker>
      </View>

      {/* Botão de cancelar */}
      <TouchableOpacity
        style={[styles.button, styles.cancelButton]}
        onPress={() => navigation.goBack()}
      >
        <Text style={styles.textButton}>Cancelar</Text>
      </TouchableOpacity>

      {/* Botão de salvar */}
      <TouchableOpacity
        style={[styles.button, styles.saveButton]}
        onPress={salvar}
      >
        <Text style={[styles.textButton, { color: '#fff' }]}>Salvar</Text>
      </TouchableOpacity>

    </View>
  );
}

// Estilos da tela
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    alignItems: 'center',
  },

  // Título da tela
  titulo: {
    marginTop: 25,
    marginBottom: 25,
    fontSize: 16,
    fontWeight: 'bold'
  },

  // Estilo dos inputs
  input: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 10,
    padding: 10,
    marginBottom: 16,
    width: '95%',
    height: 50
  },

  // Área de ações (não usada diretamente aqui)
  actions: {
    flexDirection: "row",
    justifyContent: "flex-end",
  },

  // Estilo base dos botões
  button: {
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 8,
    marginLeft: 8,
    width: '95%',
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 10
  },

  // Botão cancelar
  cancelButton: {
    backgroundColor: "#eee",
  },

  // Botão salvar
  saveButton: {
    backgroundColor: "#4CAF50",
  },

  // Container do Picker (dropdown)
  pickerContainer: {
    width: '95%',
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 12,
    marginBottom: 16,
  },

  // Texto dos botões
  textButton: {
    fontSize: 16
  }

});
