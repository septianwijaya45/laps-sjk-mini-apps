<?php

use App\Http\Controllers\CaseHistoryController;
use App\Http\Controllers\CaseStatusController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\LegalCaseController;
use App\Http\Controllers\PublicCaseHistoryController;
use Illuminate\Support\Facades\Route;

Route::redirect('/', '/login')->name('home');

Route::get('/public/cases/{caseNumber}/history', [PublicCaseHistoryController::class, 'show'])
    ->middleware('throttle:60,1')
    ->name('public.cases.history');

Route::middleware(['auth', 'verified'])->group(function () {
    Route::get('dashboard', DashboardController::class)->name('dashboard');

    Route::resource('cases', LegalCaseController::class)->parameters(['cases' => 'case']);
    Route::patch('cases/{case}/status', [CaseStatusController::class, 'update'])->name('cases.status.update');

    Route::get('histories', [CaseHistoryController::class, 'index'])->name('histories.index');
});

require __DIR__.'/settings.php';