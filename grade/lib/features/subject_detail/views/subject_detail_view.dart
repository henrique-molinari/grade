import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../view_models/subject_detail_view_model.dart';
import 'widgets/kanban_column.dart';
// import '../../../data/models/tarefa_model.dart';

class SubjectDetailView extends StatelessWidget {
  final SubjectDetailViewModel viewModel;

  const SubjectDetailView({super.key, required this.viewModel});

  @override
  Widget build(BuildContext context) {
    // Usamos o ChangeNotifierProvider.value porque a ViewModel já foi criada na navegação
    return ChangeNotifierProvider.value(
      value: viewModel,
      child: DefaultTabController(
        length: 4,
        initialIndex: 1, // Começa na aba Kanban para testarmos
        child: Scaffold(
          appBar: AppBar(
            backgroundColor: viewModel.materia.color,
            title: Text(
              viewModel.materia.nome.toUpperCase(),
              style: const TextStyle(fontWeight: FontWeight.bold),
            ),
            bottom: const TabBar(
              isScrollable: true,
              indicatorColor: Colors.white,
              tabs: [
                Tab(icon: Icon(Icons.calendar_month), text: 'Planner'),
                Tab(icon: Icon(Icons.view_kanban), text: 'Kanban'),
                Tab(icon: Icon(Icons.edit_note), text: 'Notas'),
                Tab(icon: Icon(Icons.quiz), text: 'Exercícios'),
              ],
            ),
          ),
          body: Consumer<SubjectDetailViewModel>(
            builder: (context, vm, child) => TabBarView(
              children: [
                // 1. ABA PLANNER (Ainda como placeholder)
                const Center(child: Text('Em breve: Planner')),

                // 2. ABA KANBAN
                // Usamos o SingleChildScrollView horizontal para as colunas não espremerem na tela
                SingleChildScrollView(
                  scrollDirection: Axis.horizontal,
                  padding: const EdgeInsets.symmetric(vertical: 16),
                  child: Row(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      KanbanColumn(
                        titulo: 'A FAZER',
                        tarefas: vm.tarefasAFazer,
                        corDestaque: Colors.white70,
                      ),
                      KanbanColumn(
                        titulo: 'ESTUDANDO',
                        tarefas: vm.tarefasEstudando,
                        corDestaque: vm
                            .materia
                            .color, // Usa a cor da matéria definida na Home
                      ),
                      KanbanColumn(
                        titulo: 'CONCLUÍDO',
                        tarefas: vm.tarefasConcluidas,
                        corDestaque: Colors.greenAccent,
                      ),
                    ],
                  ),
                ),

                // 3. ABA NOTAS (Editor de texto minimalista)
                Padding(
                  padding: const EdgeInsets.all(16.0),
                  child: Builder(
                    // Usamos um Builder para isolar o escopo do controller
                    builder: (context) {
                      // Criamos o controller uma única vez com o valor inicial da VM
                      final controller = TextEditingController(
                        text: vm.nota.conteudo,
                      );

                      return TextField(
                        controller: controller,
                        maxLines: null,
                        expands: true,
                        textAlignVertical: TextAlignVertical.top,
                        style: const TextStyle(
                          color: Colors.white,
                          fontSize: 16,
                        ),
                        decoration: const InputDecoration(
                          hintText: 'Comece a escrever seu resumo aqui...',
                          hintStyle: TextStyle(color: Colors.white24),
                          border: InputBorder.none,
                        ),
                        // MVVM: Enviamos o dado para a ViewModel
                        onChanged: (text) {
                          vm.atualizarNota(text);
                        },
                      );
                    },
                  ),
                ),

                // 4. ABA EXERCÍCIOS
                const Center(child: Text('Em breve: Exercícios')),
              ],
            ),
          ),
          floatingActionButton: FloatingActionButton(
            backgroundColor: viewModel.materia.color,
            child: const Icon(Icons.add, color: Colors.white),
            onPressed: () => _mostrarDialogoNovaTarefa(context, viewModel),
          ),
        ),
      ),
    );
  }

  void _mostrarDialogoNovaTarefa(
    BuildContext context,
    SubjectDetailViewModel vm,
  ) {
    showDialog(
      context: context,
      builder: (context) => AlertDialog(
        backgroundColor: const Color(0xFF1A1A1A),
        title: const Text(
          'Novo Tema de Estudo',
          style: TextStyle(color: Colors.white),
        ),
        content: TextField(
          onChanged: vm.atualizarTituloTarefa, // Altera direto na VM
          autofocus: true,
          style: const TextStyle(color: Colors.white),
          decoration: const InputDecoration(
            hintText: 'Ex: Derivadas Parciais',
            hintStyle: TextStyle(color: Colors.grey),
            enabledBorder: UnderlineInputBorder(
              borderSide: BorderSide(color: Colors.white24),
            ),
          ),
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(context),
            child: const Text('Cancelar', style: TextStyle(color: Colors.grey)),
          ),
          ElevatedButton(
            style: ElevatedButton.styleFrom(backgroundColor: vm.materia.color),
            onPressed: () {
              vm.adicionarTarefa(); // Salva o que está na VM
              Navigator.pop(context);
            },
            child: const Text(
              'Adicionar',
              style: TextStyle(color: Colors.white),
            ),
          ),
        ],
      ),
    );
  }
}
