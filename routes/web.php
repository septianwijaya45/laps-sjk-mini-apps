<?php

use App\Http\Controllers\CaseStatusController;
use App\Http\Controllers\LegalCaseController;
use App\Http\Controllers\PublicCaseHistoryController;
use Illuminate\Support\Facades\Route;

Route::redirect('/', '/login')->name('home');

Route::middleware('throttle:60,1')->group(function () {
    Route::get('/public/cases', [PublicCaseHistoryController::class, 'index'])
        ->name('public.cases.index');
    Route::get('/public/cases/{caseNumber}/history', [PublicCaseHistoryController::class, 'show'])
        ->name('public.cases.history');
});

Route::middleware(['auth', 'verified'])->group(function () {
    Route::redirect('dashboard', '/cases')->name('dashboard');

    Route::resource('cases', LegalCaseController::class)->parameters(['cases' => 'case']);
    Route::patch('cases/{case}/status', [CaseStatusController::class, 'update'])->name('cases.status.update');

    Route::redirect('histories', '/cases')->name('histories.index');
});

require __DIR__.'/settings.php';