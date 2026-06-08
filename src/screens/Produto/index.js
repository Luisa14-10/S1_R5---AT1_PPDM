// Importa a barra de status do Expo
import { StatusBar } from 'expo-status-bar';

// Hooks do React para estado, efeitos e memorização de funções
import { useState, useEffect, useCallback } from 'react';

// Componentes básicos de interface do React Native
import { StyleSheet, Text, View, TouchableOpacity, FlatList, Alert } from 'react-native';

// Hooks de navegação entre telas
import { useNavigation, useFocusEffect } from '@react-navigation/native';

import api from '../../api/api';

export default function ProdutoScreen() {
  // Hook para navegação
  const navigation = useNavigation();

  // Estado que armazena a lista de produtos
  const [produtos, setProdutos] = useState([]);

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

  function getIdProduto(item) {
    return item.Id || item.id || item.idProduto || item.IdProduto;
  }

  function getIdCategoria(item) {
    return item.IdCategoria || item.idCategoria || item.CategoriaId || item.categoriaId;
  }

  function getNomeProduto(item) {
    return item.NomeProduto || item.nomeProduto || item.nome || item.Nome;
  }

  function getValorProduto(item) {
    return item.Valor || item.valor;
  }

  function getNomeCategoria(item) {
    return item.NomeCategoria || item.nomeCategoria || item.nomeCategoriaProduto || item.Categoria || item.categoria || getIdCategoria(item);
  }

  // Executa ao montar o componente (uma única vez)
  useEffect(() => {
    try {
      const setup = async () => {
        // Carrega os dados iniciais
        await loadData();
      }
      setup();
    } catch (error) {
      console.log(error);
      Alert.alert('Ocorreu um erro');
    }
  }, []);

  // Executa sempre que a tela ganha foco
  useFocusEffect(
    useCallback(() => {
      async function load() {
        await loadData(); // Atualiza a lista ao voltar para a tela
      }
      load();
    }, [])
  );

  // Função para carregar todos os produtos do banco
  async function loadData() {
    try {
      const response = await api.get('/produtos');
      const data = getLista(response.data);

      setProdutos(data); // Atualiza o estado com os produtos
    } catch (error) {
      console.log(error);
      Alert.alert('Ocorreu um erro', error.message);
    }
  }

  // Função para editar um produto
  async function editarProduto(item) {
    try {
      if (!item) {
        Alert.alert('Atenção', 'Selecione um produto para editar');
        return
      }

      navigation.navigate('ProdutoScreenEditar', {
        ...item,
        Id: getIdProduto(item),
        IdCategoria: getIdCategoria(item),
        NomeProduto: getNomeProduto(item),
        Valor: getValorProduto(item)
      })
    } catch (error) {
      Alert.alert("Erro", "Não foi possível editar o produto.");
    }
  }

  // Função para deletar um produto
  async function deletarProduto(id) {
    Alert.alert('Confirmação', 'Deseja realmente excluir este produto?',
      [
        {
          text: 'Cancelar',
          style: 'cancel'
        },
        {
          text: 'Excluir',
          style: 'destructive',
          onPress: async () => {
            try {
              if (!id || id <= 0) {
                Alert.alert('Atenção', 'ID do produto é inválido');
                return
              }

              await api.delete(`/produtos/${id}`);
              await loadData();
            } catch (error) {
              console.log(error);
              Alert.alert("Erro", "Não foi possível excluir o produto.");
            }
          }
        }
      ]
    )
  }

  // Renderização da tela
  return (
    <View style={styles.container}>
      <StatusBar style="auto" />

      {/* Cabeçalho da tela */}
      <View style={styles.header}>
        <Text style={styles.titleScreen}>Gestão de produtos</Text>

        {/* Botão para adicionar novo produto */}
        <TouchableOpacity style={styles.addButton} onPress={() => navigation.navigate('ProdutoScreenIncluir')}>
          <Text style={styles.addButtonText}>+ Novo</Text>
        </TouchableOpacity>
      </View>

      {/* Lista de produtos */}
      <FlatList
        data={produtos}
        keyExtractor={(item, index) => String(getIdProduto(item) || index)} // Define chave única
        contentContainerStyle={{ paddingBottom: 20 }}
        renderItem={({ item }) => (
          <View style={styles.card}>

            {/* Barra lateral decorativa */}
            <View style={styles.sideBar} />

            <View style={styles.cardInner}>
              <View style={styles.cardContent}>
                {/* Exibição dos dados do produto */}
                <Text style={styles.title}>ID: {getIdProduto(item)}</Text>
                <Text style={styles.title}>Produto: {getNomeProduto(item)}</Text>
                <Text style={styles.title}>Valor R$: {getValorProduto(item)}</Text>
                <Text style={styles.title}>Categoria: {getNomeCategoria(item)}</Text>
              </View>

              {/* Área de ações */}
              <View style={styles.actions}>

                {/* Botão de editar */}
                <TouchableOpacity
                  style={[styles.iconButton]}
                  onPress={() => editarProduto(item)}
                >
                  <Text style={styles.iconText}>✏️ Editar</Text>
                </TouchableOpacity>

                {/* Botão de excluir */}
                <TouchableOpacity
                  style={[styles.iconButton]}
                  onPress={() => deletarProduto(getIdProduto(item))}
                >
                  <Text style={styles.iconText}>🗑️ Excluir</Text>
                </TouchableOpacity>
              </View>
            </View>

          </View>
        )}
      />
    </View>
  );
}

// Estilos da tela
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },

  // Barra lateral laranja decorativa
  sideBar: {
    width: 6,
    backgroundColor: "#FF9800",
  },

  cardInner: {
    flex: 1,
    padding: 16,
  },

  // Cabeçalho da tela
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingTop: 20,
  },

  titleScreen: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#1E293B",
  },

  // Botão de adicionar
  addButton: {
    backgroundColor: "#4CAF50",
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 20,
  },

  addButtonText: {
    color: "#fff",
    fontWeight: "600",
    fontSize: 14,
  },

  // Card de cada produto
  card: {
    flexDirection: 'row',
    width: '95%',
    backgroundColor: "#ffffff",
    borderRadius: 12,
    marginTop: 12,
    marginHorizontal: 10,
    overflow: 'hidden',

    // Sombra iOS
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },

    // Sombra Android
    elevation: 4,
  },

  cardContent: {
    marginBottom: 12,
  },

  title: {
    fontSize: 14,
    fontWeight: "600",
    color: "#333",
  },

  // Área dos botões
  actions: {
    flexDirection: "row",
    justifyContent: "flex-end",
  },

  iconButton: {
    flex: 1,
    paddingVertical: 12,
    justifyContent: "center",
    alignItems: "center",
    marginEnd: 5,
    backgroundColor: "#E3F2FD",
  },

  iconText: {
    fontWeight: "600",
  },
});
