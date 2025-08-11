import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { useEffect, useState } from 'react';
import {
  Dimensions,
  FlatList,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

const { width } = Dimensions.get('window');
const presetCategories = ['Work', 'Personal', 'Shopping'];

export default function App() {
  const [tasks, setTasks] = useState([]);
  const [taskText, setTaskText] = useState('');
  const [category, setCategory] = useState('');
  const [customCategory, setCustomCategory] = useState('');

  useEffect(() => {
    loadTasks();
  }, []);

  useEffect(() => {
    saveTasks();
  }, [tasks]);

  const saveTasks = async () => {
    try {
      await AsyncStorage.setItem('tasks', JSON.stringify(tasks));
    } catch (e) {
      console.error('Saving error:', e);
    }
  };

  const loadTasks = async () => {
    try {
      const saved = await AsyncStorage.getItem('tasks');
      if (saved) setTasks(JSON.parse(saved));
    } catch (e) {
      console.error('Loading error:', e);
    }
  };

  const handleAddTask = () => {
    const finalCategory = customCategory || category || 'General';
    if (!taskText.trim()) return;

    const newTask = {
      id: Date.now(),
      title: taskText,
      category: finalCategory,
      completed: false,
    };
    setTasks([newTask, ...tasks]);
    setTaskText('');
    setCategory('');
    setCustomCategory('');
  };

  const handleDeleteTask = (id) => {
    setTasks(tasks.filter((t) => t.id !== id));
  };

  const toggleTaskCompletion = (id) => {
    setTasks(
      tasks.map((t) =>
        t.id === id ? { ...t, completed: !t.completed } : t
      )
    );
  };

  const renderItem = ({ item }) => (
    <View style={styles.taskItem}>
      <TouchableOpacity onPress={() => toggleTaskCompletion(item.id)}>
        <Text
          style={[
            styles.taskText,
            {
              textDecorationLine: item.completed ? 'line-through' : 'none',
              color: item.completed ? '#888' : '#fff',
            },
          ]}
        >
          {item.title} ({item.category})
        </Text>
      </TouchableOpacity>
      <TouchableOpacity onPress={() => handleDeleteTask(item.id)}>
        <Text style={styles.deleteButton}>🗑️</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <SafeAreaView style={styles.safeContainer}>
      <ScrollView
        contentContainerStyle={styles.scrollContainer}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={styles.header}>📝 To-Do App with Categories</Text>

        <TextInput
          style={styles.input}
          placeholder="Enter your task..."
          value={taskText}
          onChangeText={setTaskText}
          placeholderTextColor="#999"
        />

        <Text style={styles.subHeader}>Choose a category:</Text>
        <View style={styles.categoryButtonsContainer}>
          {presetCategories.map((cat) => (
            <TouchableOpacity
              key={cat}
              style={[
                styles.categoryButton,
                category === cat && styles.categoryButtonSelected,
              ]}
              onPress={() => setCategory(cat)}
            >
              <Text style={styles.categoryButtonText}>{cat}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.subHeader}>Or enter custom category:</Text>
        <TextInput
          style={styles.input}
          placeholder="e.g. Fitness, Study..."
          value={customCategory}
          onChangeText={setCustomCategory}
          placeholderTextColor="#999"
        />

        <TouchableOpacity style={styles.addButton} onPress={handleAddTask}>
          <Text style={styles.addButtonText}>Add Task</Text>
        </TouchableOpacity>

        <FlatList
          data={tasks}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderItem}
          contentContainerStyle={styles.taskList}
          scrollEnabled={false}
        />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeContainer: {
    flex: 1,
    backgroundColor: '#121212',
  },
  scrollContainer: {
    // padding: width * 0.05, // 5% padding from both sides
    padding: width < 500 ? width * 0.08 : width * 0.05,
    paddingBottom: 100,
    paddingTop:50,
  },
  header: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 15,
    textAlign: 'center',
  },
  subHeader: {
    color: '#ccc',
    fontSize: 14,
    marginTop: 12,
    marginBottom: 4,
  },
  input: {
    backgroundColor: '#1f1f1f',
    padding: 12,
    borderRadius: 8,
    color: '#fff',
    marginBottom: 10,
    borderColor: '#333',
    borderWidth: 1,
  },
  addButton: {
    backgroundColor: '#4CAF50',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 20,
  },
  addButtonText: {
    color: '#fff',
    fontSize: 16,
  },
  taskList: {
    gap: 10,
  },
  taskItem: {
    backgroundColor: '#2c2c2c',
    padding: 14,
    borderRadius: 8,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  taskText: {
    color: '#fff',
    fontSize: 16,
    flexShrink: 1,
  },
  deleteButton: {
    color: 'red',
    fontSize: 20,
    marginLeft: 10,
  },
  categoryButtonsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 10,
  },
  categoryButton: {
    backgroundColor: '#444',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 6,
    marginRight: 6,
    marginBottom: 6,
  },
  categoryButtonSelected: {
    backgroundColor: '#2196F3',
  },
  categoryButtonText: {
    color: '#fff',
  },
});
