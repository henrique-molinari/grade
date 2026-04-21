import 'package:flutter/material.dart';
import '../../../data/models/materia_model.dart';

class HomeViewModel extends ChangeNotifier {
  // Encapsulamento (POO): Lista privada para evitar manipulação externa direta
  final List<Materia> _materias = [];

  // Getter público para que a View possa ler as matérias
  List<Materia> get materias => List.unmodifiable(_materias);

  // Lógica para adicionar uma nova pasta/matéria
  void criarMateria({required String nome, required int corHex}) {
    final novaMateria = Materia(nome: nome, colorValue: corHex);
    _materias.add(novaMateria);
    
    // Notifica a View para reconstruir a lista na tela
    notifyListeners();
  }

  // Lógica para excluir uma matéria
  void excluirMateria(String id) {
    _materias.removeWhere((materia) => materia.id == id);
    notifyListeners();
  }
}