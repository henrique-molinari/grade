import 'package:flutter/material.dart';
import '../../../data/models/materia_model.dart';

class SubjectDetailViewModel extends ChangeNotifier {
  final Materia materia;

  // Construtor recebe a matéria selecionada
  SubjectDetailViewModel({required this.materia});

  // Espaço para futuras lógicas de:
  // - Listar tarefas do Kanban
  // - Salvar anotações
  // - Gerenciar o Planner
}
