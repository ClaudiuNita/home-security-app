import { Component } from '@angular/core';
import { FileData } from '../../models/FileData';
import { FileManagerService } from '../../services/file-manager.service';
import { CommonModule } from '@angular/common';
import { lastValueFrom } from 'rxjs';
import { Page } from '../../models/Page';

@Component({
  selector: 'app-file-manager',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './file-manager.component.html',
  styleUrl: './file-manager.component.css'
})
export class FileManagerComponent {
  
  files: FileData[] = [];
  filteredFiles: FileData[] = [];
  paginatedFiles: Page<FileData> = {} as Page<FileData>;
    
  selectedDate = '';
  todayDate = new Date().toISOString().split('T')[0];
  pageSize = 10;
  
  showModal = false;
  videoUrl = '';
  
  allCameraNr = new Set();
  selectedValues: number[] = [];
  sortColumn = '';
  sortDirection: 'asc' | 'desc' = 'asc';
  
  totalSize: string | undefined;

  constructor(private fileManager: FileManagerService) {}

  ngOnInit() {
    // this.getFilesByDate();
    this.getFilesPaginated();
  }

  ngAfterViewInit() {
    const observer = new MutationObserver(() => {
      this.highlightToday();
    });

    observer.observe(document.body, {
      childList: true,
      subtree: true
    });
  }

  async getFilesPaginated(page: number = 0, size: number = 10, selectedDate: string = '') {
    this.selectedDate = selectedDate;
    this.pageSize = size;

    await lastValueFrom(this.fileManager.getFilesPaginated(page, size, this.selectedDate)).then(
      paginatedFiles => {
        this.files = paginatedFiles.content
        this.paginatedFiles = paginatedFiles;
      }
    );
    
    this.filteredFiles = this.files;
    this.totalSize = Intl.NumberFormat('en-us', {minimumFractionDigits: 2})
      .format(this.files.reduce((sum, file) => sum + file.size, 0));
    this.allCameraNr = new Set(this.files.map(file => file.cameraNr));
  }

  // To be removed
  // Unused function, but kept for potential future use
  async getFilesByDate(selectedDate?: string) {
    await lastValueFrom(this.fileManager.getFilesByDate(selectedDate)).then(
      files => this.files = files
    );

    this.filteredFiles = this.files;
    this.totalSize = Intl.NumberFormat('en-us', {minimumFractionDigits: 2})
      .format(this.files.reduce((sum, file) => sum + file.size, 0));
    this.allCameraNr = new Set(this.files.map(file => file.cameraNr));
  }

  highlightToday() {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const timestamp = today.getTime();

    const el = document.querySelector(
      `[data-date="${timestamp}"]`
    );
    el?.classList.add('bg-gray-500');
  }

  sortBy(column: any) {
    if (this.sortColumn === column) {
      this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortColumn = column;
      this.sortDirection = 'asc';
    }

    this.filteredFiles.sort((a: any, b: any) => {
      let valA = a[column];
      let valB = b[column];

      if (column === 'created') {
        valA = new Date(a[column]).getTime();
        valB = new Date(b[column]).getTime();
      }

      if (valA < valB) return this.sortDirection === 'asc' ? -1 : 1;
      if (valA > valB) return this.sortDirection === 'asc' ? 1 : -1;
      return 0;
    });
  }

  onCameraSelect(event: any) {
    const value = event.target.value;
    const isChecked = event.target.checked;
    
    if (isChecked) {
      this.selectedValues.push(value);
    } else {
      this.selectedValues = this.selectedValues.filter(v => v !== value);
    }

    this.filteredFiles = this.files;
    if (this.selectedValues.length > 0)
      this.filteredFiles = this.files.filter(file => this.selectedValues.find(v => v == file.cameraNr))

    this.totalSize = Intl.NumberFormat('en-us', {minimumFractionDigits: 2})
      .format(this.filteredFiles.reduce((sum, file) => sum + file.size, 0));
  }

  downloadFile(file: FileData) {
    this.fileManager.downloadFile(file);
  }

  deleteFile(file: FileData) {
    this.fileManager.deleteFile(file).subscribe(
      () => window.location.reload()
    );
  }

  getVideoUrl(fileName: string) {
    this.showModal = true;
    this.videoUrl = this.fileManager.getVideoUrl(fileName);;
  }

  getVideoThumbnailUrl(fileName: string) {
    return this.fileManager.getVideoUrl(fileName);
  }


  previousPage() {
    const pageNumber = this.paginatedFiles.number;
    const size = this.paginatedFiles.size ?? this.pageSize;
    if (pageNumber > 0) {
      this.getFilesPaginated(pageNumber - 1, size, this.selectedDate);
    }
  }

  nextPage() {
    const pageNumber = this.paginatedFiles.number;
    const size = this.paginatedFiles.size ?? this.pageSize;
    if (pageNumber < this.paginatedFiles.totalPages - 1) {
      this.getFilesPaginated(pageNumber + 1, size, this.selectedDate);
    }
  }

  goToPage(pageNumber: number) {
    const size = this.paginatedFiles.size ?? this.pageSize;
    this.getFilesPaginated(pageNumber, size, this.selectedDate);
  }

  onPageSizeChange(event: Event) {
    const pageNumber = this.paginatedFiles.number;
    const selectedSize = Number((event.target as HTMLSelectElement).value) || this.pageSize;
    this.pageSize = selectedSize;
    this.getFilesPaginated(pageNumber, this.pageSize, this.selectedDate);
  }

  get visiblePages(): number[] {
    const pageNumber = this.paginatedFiles.number || 0;
    const totalPages = this.paginatedFiles.totalPages || 1;
    const maxVisiblePages = 5;
    let start = Math.max(0, pageNumber - Math.floor(maxVisiblePages / 2));
    let end = Math.min(totalPages, start + maxVisiblePages);
    start = Math.max(0, end - maxVisiblePages);
    return Array.from({ length: end - start }, (_, i) => start + i);
  }
}
