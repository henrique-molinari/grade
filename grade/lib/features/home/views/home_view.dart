import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../view_models/home_view_model.dart';

class HomeView extends StatelessWidget {
  const HomeView({super.key});

  @override
  Widget build(BuildContext context) {
    // Escutando a ViewModel
    final viewModel = context.watch<HomeViewModel>();

    return Scaffold(
      appBar: AppBar(
        title: const Text(
          'GRADE',
          style: TextStyle(fontWeight: FontWeight.bold, letterSpacing: 2),
        ),
        actions: [
          IconButton(
            icon: const Icon(Icons.add_circle_outline),
            onPressed: () => _mostrarDialogoCriarMateria(context, viewModel),
          ),
        ],
      ),
      body: viewModel.materias.isEmpty
          ? const Center(
              child: Text(
                'Nenhuma matéria cadastrada.\nToque no + para começar.',
                textAlign: TextAlign.center,
              ),
            )
          : GridView.builder(
              padding: const EdgeInsets.all(16),
              gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
                crossAxisCount: 2,
                crossAxisSpacing: 16,
                mainAxisSpacing: 16,
              ),
              itemCount: viewModel.materias.isEmpty
                  ? 0
                  : viewModel.materias.length,
              itemBuilder: (context, index) {
                final materia = viewModel.materias[index];
                return GestureDetector(
                  onTap: () {
                    // Futura navegação para o Planner/Kanban da matéria
                  },
                  child: Container(
                    decoration: BoxDecoration(
                      color: Color(materia.colorValue),
                      borderRadius: BorderRadius.circular(16),
                    ),
                    padding: const EdgeInsets.all(16),
                    child: Column(
                      mainAxisAlignment: MainAxisAlignment.end,
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        const Icon(Icons.folder, color: Colors.white, size: 40),
                        const SizedBox(height: 8),
                        Text(
                          materia.nome,
                          style: const TextStyle(
                            color: Colors.white,
                            fontWeight: FontWeight.bold,
                            fontSize: 18,
                          ),
                        ),
                      ],
                    ),
                  ),
                );
              },
            ),
    );
  }

  // Função auxiliar para o diálogo de criação (POO: Separação de métodos)
  void _mostrarDialogoCriarMateria(
    BuildContext context,
    HomeViewModel viewModel,
  ) {
    final controller = TextEditingController();
    showDialog(
      context: context,
      builder: (context) => AlertDialog(
        title: const Text('Nova Matéria'),
        content: TextField(
          controller: controller,
          decoration: const InputDecoration(
            hintText: 'Nome da matéria (ex: Cálculo I)',
          ),
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(context),
            child: const Text('Cancelar'),
          ),
          ElevatedButton(
            onPressed: () {
              if (controller.text.isNotEmpty) {
                // Aqui usamos a cor 0 (vermelha) por enquanto, depois faremos o seletor
                viewModel.criarMateria(
                  nome: controller.text,
                  corHex: 0xFFF44336,
                );
                Navigator.pop(context);
              }
            },
            child: const Text('Criar'),
          ),
        ],
      ),
    );
  }
}
