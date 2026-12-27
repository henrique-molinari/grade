import 'package:flutter/material.dart';
import '../../../data/models/materia_model.dart';
import '../../../data/models/tarefa_model.dart';
import '../../../data/models/nota_model.dart';

class SubjectDetailViewModel extends ChangeNotifier {
  final Materia materia;
  final List<Tarefa> _tarefas = [];

  late Nota _nota;
  // Estado do formulário de nova tarefa (MVVM Estrito)
  String _novoTituloTarefa = '';

  SubjectDetailViewModel({required this.materia}) {
    // Inicializa a nota vazia no construtor
    _nota = Nota(materiaId: materia.id, conteudo: '');
  }

  // Getters para filtrar as tarefas por status
  List<Tarefa> get tarefasAFazer =>
      _tarefas.where((t) => t.status == KanbanStatus.aFazer).toList();

  List<Tarefa> get tarefasEstudando =>
      _tarefas.where((t) => t.status == KanbanStatus.estudando).toList();

  List<Tarefa> get tarefasConcluidas =>
      _tarefas.where((t) => t.status == KanbanStatus.concluido).toList();

  Nota get nota => _nota;

  // Atualiza o título na memória da ViewModel enquanto o usuário digita
  void atualizarTituloTarefa(String valor) {
    _novoTituloTarefa = valor;
  }

  // Executa a criação da tarefa e limpa o estado temporário
  void adicionarTarefa() {
    if (_novoTituloTarefa.trim().isNotEmpty) {
      final novaTarefa = Tarefa(
        materiaId: materia.id,
        titulo: _novoTituloTarefa.trim(),
      );
      _tarefas.add(novaTarefa);
      _novoTituloTarefa = ''; // Reset do campo
      notifyListeners();
    }
  }

  // POO: Remove uma tarefa da lista baseada no seu ID único
  void excluirTarefa(String id) {
    _tarefas.removeWhere((t) => t.id == id);
    notifyListeners(); // Notifica a View para remover o Card da tela
  }

  // POO: Altera o estado de uma tarefa (ex: mover para Concluído)
  void moverTarefa(Tarefa tarefa, KanbanStatus novoStatus) {
    // Encontra o índice da tarefa original na lista
    final index = _tarefas.indexWhere((t) => t.id == tarefa.id);

    if (index != -1) {
      // Cria uma nova instância da tarefa com o novo status (Imutabilidade)
      _tarefas[index] = tarefa.copyWith(status: novoStatus);
      notifyListeners(); // Faz as colunas do Kanban se reorganizarem
    }
  }

  // Método para atualizar o texto (MVVM: a View chama isso a cada letra digitada)
  void atualizarNota(String novoTexto) {
    _nota = _nota.copyWith(conteudo: novoTexto);
    // Não usamos notifyListeners() aqui para não fechar o teclado/perder o foco,
    // a menos que seja necessário atualizar outros componentes da tela.
  }
}
