import React, { useEffect, useState } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Text, TouchableOpacity, View, TextInput, SectionList, StyleSheet } from 'react-native';

type Contact = {
  id: number;
  name: string;
  phoneNumber: string;
  email: string;
};

export default function ManagerPhoneContact() {
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [openAddModal, setOpenAddModal] = useState(false);
  const [openEditModal, setOpenEditModal] = useState(false);
  const [idEdit, setIdEdit] = useState<number | null>(null);
  const [name, setName] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [email, setEmail] = useState('');

  useEffect(() => {
    const loadContacts = async () => {
      const savedContacts = await AsyncStorage.getItem('contacts');
      if (savedContacts) {
        setContacts(JSON.parse(savedContacts));
      }
    };
    loadContacts();
  }, []);

  const saveContacts = async (data: Contact[]) => {
    setContacts(data);
    await AsyncStorage.setItem('contacts', JSON.stringify(data));
  };

  const addNewContact = async () => {
    if (!name || !phoneNumber) {
      alert('Tên và số điện thoại không được để trống');
      return;
    }
    const newContact: Contact = {
      id: Date.now(),
      name,
      phoneNumber,
      email,
    };
    const updated = [...contacts, newContact];
    await saveContacts(updated);
    alert('Thêm danh bạ thành công');
    resetForm();
    setOpenAddModal(false);
  };

  const editContact = async () => {
    if (idEdit === null) return;
    const updatedContacts = contacts.map(c =>
      c.id === idEdit ? { id: idEdit, name, phoneNumber, email } : c
    );
    await saveContacts(updatedContacts);
    alert('Sửa danh bạ thành công');
    resetForm();
    setOpenEditModal(false);
  };

  const deleteContact = async (id: number) => {
    const filtered = contacts.filter(c => c.id !== id);
    await saveContacts(filtered);
    alert('Xoá danh bạ thành công');
  };

  const resetForm = () => {
    setName('');
    setPhoneNumber('');
    setEmail('');
    setIdEdit(null);
  };

  const openEdit = (contact: Contact) => {
    setIdEdit(contact.id);
    setName(contact.name);
    setPhoneNumber(contact.phoneNumber);
    setEmail(contact.email);
    setOpenEditModal(true);
  };
  const groupContactsByFirstLetter = (contacts: Contact[]) => {
    const grouped = contacts.reduce((acc, contact) => {
      const firstLetter = contact.name.charAt(0).toUpperCase();
      if (!acc[firstLetter]) {
        acc[firstLetter] = [];
      }
      acc[firstLetter].push(contact);
      return acc;
    }, {} as Record<string, Contact[]>);

    return Object.keys(grouped)
      .sort()
      .map(letter => ({
        title: letter,
        data: grouped[letter].sort((a, b) => a.name.localeCompare(b.name))
      }));
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Danh bạ</Text>
        <TouchableOpacity style={styles.addButton} onPress={() => setOpenAddModal(true)}>
          <Text style={styles.addButtonText}>+ Thêm mới</Text>
        </TouchableOpacity>
      </View>

      <SectionList
        sections={groupContactsByFirstLetter(contacts)}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => (
          <View style={styles.contactCard}>
            <Text style={styles.contactName}>{item.name}</Text>
            <Text style={styles.contactInfo}>{item.phoneNumber}</Text>
            <Text style={styles.contactInfo}>{item.email}</Text>
            <View style={styles.actionRow}>
              <TouchableOpacity onPress={() => openEdit(item)}>
                <Text style={styles.editButton}>Sửa</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => deleteContact(item.id)}>
                <Text style={styles.deleteButton}>Xoá</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
        renderSectionHeader={({ section }) => (
          <Text style={styles.sectionHeader}>{section.title}</Text>
        )}
      />
      {openAddModal && (
        <View style={styles.modal}>
          <Text style={styles.modalTitle}>Thêm danh bạ mới</Text>
          <TextInput value={name} onChangeText={setName} placeholder="Tên" style={styles.input} />
          <TextInput value={phoneNumber} onChangeText={setPhoneNumber} placeholder="Số điện thoại" keyboardType="phone-pad" style={styles.input} />
          <TextInput value={email} onChangeText={setEmail} placeholder="Email" keyboardType="email-address" style={styles.input} />
          <TouchableOpacity style={styles.saveButton} onPress={addNewContact}>
            <Text style={styles.saveButtonText}>Thêm</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => { resetForm(); setOpenAddModal(false); }}>
            <Text style={styles.closeButton}>Đóng</Text>
          </TouchableOpacity>
        </View>
      )}
      {openEditModal && (
        <View style={styles.modal}>
          <Text style={styles.modalTitle}>Sửa danh bạ</Text>
          <TextInput value={name} onChangeText={setName} placeholder="Tên" style={styles.input} />
          <TextInput value={phoneNumber} onChangeText={setPhoneNumber} placeholder="Số điện thoại" keyboardType="phone-pad" style={styles.input} />
          <TextInput value={email} onChangeText={setEmail} placeholder="Email" keyboardType="email-address" style={styles.input} />
          <TouchableOpacity style={styles.saveButton} onPress={editContact}>
            <Text style={styles.saveButtonText}>Lưu</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => { resetForm(); setOpenEditModal(false); }}>
            <Text style={styles.closeButton}>Đóng</Text>
          </TouchableOpacity>
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: '#f9f9f9'
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold'
  },
  addButton: {
    backgroundColor: '#4CAF50',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 6
  },
  addButtonText: {
    color: '#fff',
    fontWeight: 'bold'
  },
  sectionHeader: {
    fontSize: 16,
    fontWeight: 'bold',
    marginTop: 10,
    marginBottom: 4,
    color: '#333'
  },
  contactCard: {
    backgroundColor: '#fff',
    padding: 12, borderRadius: 8,
    marginVertical: 6,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2
  },
  contactName: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 4
  },
  contactInfo: {
    fontSize: 14,
    color: '#555'
  },
  actionRow: {
    flexDirection: 'row',
    marginTop: 8,
    justifyContent: 'flex-end'
  },
  editButton: {
    color: 'green',
    marginRight: 16,
    fontWeight: 'bold'
  },
  deleteButton: {
    color: 'red',
    fontWeight: 'bold'
  },
  modal: {
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 8,
    marginTop: 16,
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 5,
    elevation: 3
  },
  modalTitle: {
    fontWeight: 'bold', fontSize: 18,
    marginBottom: 12
  },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 6,
    padding: 10,
    marginVertical: 6,
    backgroundColor: '#fafafa'
  },
  saveButton: {
    backgroundColor: '#2196F3',
    padding: 10,
    borderRadius: 6,
    alignItems: 'center',
    marginTop: 8
  },
  saveButtonText: {
    color: '#fff',
    fontWeight: 'bold'
  },
  closeButton: {
    color: 'red',
    marginTop: 10,
    textAlign: 'center',
    fontWeight: '600'
  },
});
