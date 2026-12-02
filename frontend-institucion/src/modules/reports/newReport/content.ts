import { ItemReport } from "./models"
import GeneralReportIcon from '@/assets/svg/general-report.svg';
import StudentsReportIcon from '@/assets/svg/students-report.svg';
import InstitutionsReportIcon from '@/assets/svg/institutions-report.svg';
import BooksPeriodIcon from '@/assets/svg/books-period.svg';
import ReadingTimeIcon from '@/assets/svg/reading-time.svg';
import MaterialIcon from '@/assets/svg/material.svg';

export const ReportKeys = {
  generalReport : 'reporte-general',
  studentsReport : 'reporte-consolidado-estudiantes',
  studentsDetailReport : 'reporte-detallado-estudiantes',
  booksPeriodReport : 'reporte-libros-periodo',
  readingTimeReport : 'reporte-tiempo-lectura',
  bibliographicMaterialReport : 'reporte-material-bibliografico'
} 

export const REPORT_LIST : ItemReport[] = [
  { 
    name: 'Reporte General', 
    description: 'Resumen general de todos los datos', 
    key: ReportKeys.generalReport, 
    icon: GeneralReportIcon 
  },

  { 
    name: 'Reporte detallado de estudiantes', 
    description: 'Datos detallados de los estudiantes por instituto', 
    key: ReportKeys.studentsDetailReport,  
    icon: StudentsReportIcon
  },

  { 
    name: 'Reporte consolidado de estudiantes', 
    description: 'Información consolidada de estudiantes', 
    key: ReportKeys.studentsReport,  
    icon: InstitutionsReportIcon
  },
  
  { 
    name: 'Reporte Libros propios por periodo', 
    description: 'Libros propios leídos por estudiantes en un periodo específico', 
    key: ReportKeys.booksPeriodReport,  
    icon: BooksPeriodIcon
  },
  { 
    name: 'Reporte Tiempo de lectura', 
    description: 'Horas de lectura acumuladas', 
    key:ReportKeys.readingTimeReport,  
    icon: ReadingTimeIcon
  }
]