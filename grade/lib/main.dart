import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'core/theme/app_theme.dart';
import 'features/home/view_models/home_view_model.dart';

void main() {
  runApp(
    // MultiProvider permite adicionar várias ViewModels conforme o app cresce
    MultiProvider(
      providers: [
        ChangeNotifierProvider(create: (_) => HomeViewModel()),
      ],
      child: const GradeApp(),
    ),
  );
}

class GradeApp extends StatelessWidget {
  const GradeApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'Grade',
      debugShowCheckedModeBanner: false,
      // Usando nosso sistema de temas definido anteriormente
      theme: AppTheme.lightTheme,
      darkTheme: AppTheme.darkTheme,
      themeMode: ThemeMode.system, // Segue o tema do celular do usuário
      home: const Scaffold(
        body: Center(child: Text('Grade App - Henrique Molinari')),
      ),
    );
  }
}