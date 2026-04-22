import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../view_models/home_view_model.dart';
import 'package:grade/core/shared_widgets/color_selector.dart';
import 'package:grade/features/subject_detail/view_models/subject_detail_view_model.dart';
import '../../subject_detail/views/subject_detail_view.dart';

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
                    Navigator.push(
                      context,
                      MaterialPageRoute(
                        builder: (context) => SubjectDetailView(
                          viewModel: SubjectDetailViewModel(materia: materia),
                        ),
                      ),
                    );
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
    // Usamos o controller apenas para o input, mas o dado vai para a VM
    showDialog(
      context: context,
      builder: (context) {
        // Consumer garante que apenas o conteúdo do diálogo reconstrua ao mudar a cor
        return Consumer<HomeViewModel>(
          builder: (context, vm, child) => AlertDialog(
            backgroundColor: const Color(0xFF1A1A1A),
            title: const Text(
              'Nova Matéria',
              style: TextStyle(color: Colors.white),
            ),
            content: Column(
              mainAxisSize: MainAxisSize.min,
              children: [
                TextField(
                  onChanged: vm.atualizarNome, // Atualiza a VM a cada tecla
                  style: const TextStyle(color: Colors.white),
                  decoration: const InputDecoration(
                    hintText: 'Nome da matéria',
                    hintStyle: TextStyle(color: Colors.grey),
                  ),
                ),
                const SizedBox(height: 24),
                ColorSelector(
                  selectedColor: vm.corSelecionada,
                  onColorSelected: vm.selecionarCor, // Chama a lógica da VM
                ),
              ],
            ),
            actions: [
              TextButton(
                onPressed: () => Navigator.pop(context),
                child: const Text('Cancelar'),
              ),
              ElevatedButton(
                style: ElevatedButton.styleFrom(
                  backgroundColor: vm.corSelecionada,
                ),
                onPressed: () {
                  vm.salvarMateria();
                  Navigator.pop(context);
                },
                child: const Text('Criar'),
              ),
            ],
          ),
        );
      },
    );
  }
}
