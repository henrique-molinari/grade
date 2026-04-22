import 'package:flutter/material.dart';
import '../../../data/models/materia_model.dart';
import '../../../data/models/tarefa_model.dart';

class SubjectDetailViewModel extends ChangeNotifier {
  final Materia materia;
  final List<Tarefa> _tarefas = [];

  SubjectDetailViewModel({required this.materia});

  // Getters para filtrar tarefas por coluna
  List<Tarefa> get tarefasAFazer =>
      _tarefas.where((t) => t.status == KanbanStatus.aFazer).toList();
  List<Tarefa> get tarefasEstudando =>
      _tarefas.where((t) => t.status == KanbanStatus.estudando).toList();
  List<Tarefa> get tarefasConcluidas =>
      _tarefas.where((t) => t.status == KanbanStatus.concluido).toList();

  void adicionarTarefa(String titulo) {
    if (titulo.isNotEmpty) {
      _tarefas.add(Tarefa(materiaId: materia.id, titulo: titulo));
      notifyListeners();
    }
  }

  void moverTarefa(Tarefa tarefa, KanbanStatus novoStatus) {
    final index = _tarefas.indexWhere((t) => t.id == tarefa.id);
    if (index != -1) {
      _tarefas[index] = tarefa.copyWith(status: novoStatus);
      notifyListeners();
    }
  }
}
