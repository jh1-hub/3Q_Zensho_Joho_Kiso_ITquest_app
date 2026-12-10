/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Skull, Award, Play, Library, Zap, BookOpen, Swords, Flame, Download, Timer, User, LogIn, LogOut, ShieldCheck, RefreshCw } from 'lucide-react';
import { TERM_CARDS } from '../data/problems';
import type { UserProfile } from '../types';
import { useGraphicsQuality } from '../contexts/GraphicsContext';
import HqBackdrop from './HqBackdrop';

interface TitleScreenProps {
  collectedCardIds: string[];
  bestTime: number | null;
  onStartGame: () => void;
  onOpenTraining: () => void;
  onOpenCollection: () => void;
  onOpenStats: () => void;
  onOpenTimeAttack: () => void;
  onStartDailyChallenge: () => void;
  installPrompt?: any;
  onInstallApp?: () => void;
  isDailyDone: boolean;
  isTimeAttackUnlocked: boolean;
  userProfile?: UserProfile | null;
  onOpenAuth?: () => void;
  onLogout?: () => void;
  onOpenAdmin?: () => void;
  isSyncing?: boolean;
  onManualSync?: () => void;
}

export default function TitleScreen({
  collectedCardIds,
  bestTime,
  onStartGame,
  onOpenTraining,
  onOpenCollection,
  onOpenStats,
  onOpenTimeAttack,
  onStartDailyChallenge,
  installPrompt,
  onInstallApp,
  isDailyDone,
  isTimeAttackUnlocked,
  userProfile,
  onOpenAuth,
  onLogout,
  onOpenAdmin,
  isSyncing = false,
  onManualSync
}: TitleScreenProps) {
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.round(seconds % 60);
    return `${mins}分 ${secs}秒`;
  };

  const { isHQ } = useGraphicsQuality();

  const [showDetails, setShowDetails] = React.useState(false);

  const toggleDetails = () => {
    setShowDetails(prev => !prev);
  };

  const uniqueCollectedCount = Array.from(new Set(collectedCardIds)).length;
  const totalUniqueCards = TERM_CARDS.length;

  const totalPossible = TERM_CARDS.length * 3;
  const collectedCount = collectedCardIds.length;

  // 魔導書レベル (1〜99) の動的経験値テーブル計算
  // 序盤はレベルアップしやすく、後半に行くにつれて必要カード総数が急増する曲線
  const levelRequirements: number[] = [0]; // インデックスがそのまま必要な累積獲得カード数に対応
  for (let lvl = 1; lvl <= 99; lvl++) {
    if (lvl === 1) {
      levelRequirements.push(0);
      continue;
    }
    if (lvl === 99) {
      levelRequirements.push(totalPossible);
      continue;
    }
    const norm = (lvl - 1) / 98; // 1〜99の進捗割合 (0.0〜1.0)
    const curveValue = totalPossible * Math.pow(norm, 2.8); // 累乗によって後半が非常に厳しくなる曲線
    const linearValue = lvl - 1; // 序盤は1レベル1枚ペース
    const blended = linearValue * (1 - norm) + curveValue * norm; // 2つの曲線のブレンド
    
    let req = Math.round(blended);
    const prevReq = levelRequirements[lvl - 1];
    
    // 確実な単調増加性の担保 (毎レベル最低1枚は増加)
    if (req <= prevReq) {
      req = prevReq + 1;
    }
    
    // レベル99に向けての残余レベル数による上限確保
    const remainingLevels = 99 - lvl;
    if (req > totalPossible - remainingLevels) {
      req = totalPossible - remainingLevels;
    }
    
    levelRequirements.push(req);
  }

  let currentLevel = 1;
  for (let lvl = 1; lvl <= 99; lvl++) {
    if (collectedCount >= levelRequirements[lvl]) {
      currentLevel = lvl;
    } else {
      break;
    }
  }

  const nextLevel = Math.min(99, currentLevel + 1);
  const currentLevelThreshold = levelRequirements[currentLevel];
  const nextLevelThreshold = levelRequirements[nextLevel];

  const progressInCurrentLevel = collectedCount - currentLevelThreshold;
  const widthInCurrentLevel = nextLevelThreshold - currentLevelThreshold;
  const levelUpRatio = widthInCurrentLevel > 0 ? Math.min(100, Math.max(0, (progressInCurrentLevel / widthInCurrentLevel) * 100)) : 100;
  const cardsNeededForNextLevel = nextLevelThreshold - collectedCount;

  // Rarity Breakdown: Separating unique count from 2nd/3rd card unlocked count
  const raritiesToShow = ['C', 'R', 'SR', 'UR'];
  const rarityBreakdown = raritiesToShow.map(rarity => {
    const cardsOfRarity = TERM_CARDS.filter(c => c.rarity === rarity);
    const totalOfRarity = cardsOfRarity.length;
    
    let firstCount = 0;
    let secondCount = 0;
    let thirdCount = 0;
    
    cardsOfRarity.forEach(card => {
      const count = collectedCardIds.filter(id => id === card.id).length;
      if (count >= 1) firstCount++;
      if (count >= 2) secondCount++;
      if (count >= 3) thirdCount++;
    });
    
    return {
      rarity,
      total: totalOfRarity,
      firstCount,
      secondCount,
      thirdCount
    };
  });

  const getLevelBadgeStyle = (lvl: number) => {
    if (lvl === 99) {
      return 'bg-gradient-to-r from-red-500 via-amber-500 to-rose-650 text-white border-2 border-yellow-300 shadow-[0_0_15px_rgba(245,158,11,0.6)] animate-pulse font-black text-2xl px-5 py-2 rounded-2xl';
    }
    if (lvl >= 80) {
      return 'bg-gradient-to-r from-amber-200 to-yellow-300 text-amber-900 border-2 border-amber-400 font-extrabold text-xl px-4 py-1.5 rounded-xl shadow-sm';
    }
    if (lvl >= 45) {
      return 'bg-gradient-to-r from-purple-200 to-fuchsia-200 text-purple-900 border-2 border-purple-300 font-extrabold text-xl px-4 py-1.5 rounded-xl shadow-sm';
    }
    if (lvl >= 15) {
      return 'bg-gradient-to-r from-blue-200 to-cyan-200 text-blue-900 border-2 border-blue-300 font-extrabold text-xl px-4 py-1.5 rounded-xl shadow-sm';
    }
    return 'bg-slate-100 text-slate-700 border-2 border-slate-300 font-extrabold text-xl px-4 py-1.5 rounded-xl shadow-sm';
  };

  const getRarityBadgeColor = (rarity: string) => {
    switch (rarity) {
      case 'C': return 'text-slate-650 bg-slate-100 border border-slate-300';
      case 'UC': return 'text-cyan-700 bg-cyan-50 border border-cyan-300';
      case 'R': return 'text-blue-700 bg-blue-55 border border-blue-300';
      case 'SR': return 'text-purple-700 bg-purple-55 border border-purple-300';
      case 'UR': return 'text-amber-700 bg-amber-55 border border-amber-305';
      case 'LG': return 'text-red-650 bg-red-55 border border-red-300 animate-pulse';
      default: return 'text-slate-550 bg-slate-105';
    }
  };

  return (
    <div className="w-full min-h-screen bg-gradient-to-b from-sky-300 via-sky-100 to-emerald-100 text-slate-800 flex flex-col items-center justify-start p-4 sm:p-6 pb-16 relative font-sans select-none border-t-8 border-blue-600 overflow-y-auto overflow-x-hidden">
      <HqBackdrop variant="world" />
      <HqBackdrop variant="world" />

      {/* 優しい陽光 */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.6)_0%,transparent_80%)] pointer-events-none"></div>
      <div className="absolute -top-12 -right-12 w-64 h-64 bg-yellow-200/50 rounded-full blur-3xl pointer-events-none"></div>
      <div className="absolute -bottom-12 -left-12 w-64 h-64 bg-emerald-200/50 rounded-full blur-3xl pointer-events-none"></div>

      {/* トップレール（ユーザー認証 & PWAインストール） */}
      {(userProfile || onOpenAuth || (installPrompt && onInstallApp)) && (
        <div className="max-w-4xl w-full mx-auto flex flex-wrap justify-between items-center z-10 border-b border-blue-200/60 pb-2.5 mb-4 gap-2">
          {/* ユーザーアカウント状態 */}
          <div className="flex items-center gap-2">
            {userProfile ? (
              <div className="flex items-center gap-2 bg-white/80 backdrop-blur border border-blue-200 py-1 px-2.5 rounded-xl shadow-xs">
                <div className="w-6 h-6 rounded-lg bg-blue-600 text-white flex items-center justify-center text-xs font-bold">
                  <User size={13} />
                </div>
                <div className="text-left">
                  <div className="text-[11px] font-bold text-slate-800 leading-none flex items-center gap-1">
                    <span>
                      {userProfile.student_year && userProfile.student_class && userProfile.student_no && userProfile.student_name
                        ? `${userProfile.student_year}年${userProfile.student_class}組${userProfile.student_no}番 ${userProfile.student_name}`
                        : userProfile.display_name || '冒険者'}
                    </span>
                    {userProfile.role === 'admin' && (
                      <span className="bg-amber-100 text-amber-800 text-[9px] px-1 py-0.2 rounded font-bold">
                        先生
                      </span>
                    )}
                    {(!userProfile.student_year || !userProfile.student_name) && onOpenAuth && (
                      <button
                        onClick={onOpenAuth}
                        className="bg-red-100 text-red-700 text-[9px] px-1 py-0.2 rounded font-bold hover:bg-red-200 transition"
                        title="生徒情報（年組番氏名）を登録してください"
                      >
                        年組番未登録
                      </button>
                    )}
                  </div>
                  <div className="flex items-center gap-1.5 text-[9px] font-medium">
                    <span className="text-emerald-700 font-bold flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                      <span>クラウド同期済み ({uniqueCollectedCount}枚)</span>
                    </span>
                    {onManualSync && (
                      <button
                        onClick={onManualSync}
                        disabled={isSyncing}
                        className="text-slate-400 hover:text-blue-600 transition p-0.5 rounded hover:bg-slate-100 disabled:opacity-50 flex items-center gap-0.5"
                        title="クラウドと最新データを同期"
                      >
                        <RefreshCw size={9} className={isSyncing ? 'animate-spin text-blue-600' : ''} />
                        <span className="text-[8.5px] text-slate-400">{isSyncing ? '同期中...' : '同期'}</span>
                      </button>
                    )}
                  </div>
                </div>

                {/* 管理者ボタン（adminのみ表示） */}
                {onOpenAdmin && userProfile?.role === 'admin' && (
                  <button
                    onClick={onOpenAdmin}
                    className="ml-1 flex items-center gap-1 font-bold text-[10px] px-2 py-1 rounded-lg shadow-xs transition bg-amber-500 hover:bg-amber-400 text-slate-950"
                    title="先生・管理者ダッシュボードを開く"
                  >
                    <ShieldCheck size={12} className="text-slate-950" />
                    <span>管理画面</span>
                  </button>
                )}

                {/* ログアウトボタン */}
                {onLogout && (
                  <button
                    onClick={onLogout}
                    className="ml-1 text-slate-400 hover:text-slate-600 p-1 rounded transition"
                    title="ログアウト"
                  >
                    <LogOut size={13} />
                  </button>
                )}
              </div>
            ) : onOpenAuth ? (
              <div className="flex flex-col sm:flex-row items-end sm:items-center gap-1.5">
                <span className="text-[9px] text-amber-900 bg-amber-100/90 border border-amber-300/80 px-2 py-1 rounded-lg font-bold shadow-xs">
                  💡 ログインで別ブラウザ・スマホへ引き継ぎ可能
                </span>
                <button
                  onClick={onOpenAuth}
                  className="flex items-center gap-1.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold text-xs px-3 py-1.5 rounded-xl shadow-xs hover:shadow transition active:scale-95 cursor-pointer"
                >
                  <LogIn size={13} className="text-white" />
                  <span>新規登録 / ログイン</span>
                </button>
              </div>
            ) : null}
          </div>

          {/* PWAインストールボタン */}
          {installPrompt && onInstallApp ? (
            <button
              onClick={onInstallApp}
              className="flex items-center gap-1 bg-gradient-to-r from-yellow-500 to-amber-500 text-yellow-950 font-black text-[11px] px-2.5 py-1 rounded-lg border border-yellow-300 shadow-md hover:scale-[1.03] active:scale-95 transition-all cursor-pointer select-none"
              id="pwa-install-header-btn"
            >
              <Download size={11} className="animate-bounce" />
              <span>アプリをインストール</span>
            </button>
          ) : null}
        </div>
      )}

      {/* メインヒーロー領域 */}
      <div className="max-w-4xl w-full mx-auto flex flex-col items-center text-center my-auto py-8 z-10 gap-6">
        
        {/* ロゴ */}
        <div className="flex flex-col items-center gap-2">
          <div className="relative">
            <div className="absolute inset-0 bg-yellow-300/40 blur-2xl rounded-full scale-125"></div>
            <div className="relative bg-gradient-to-br from-yellow-100 to-yellow-300 w-24 h-24 rounded-full border-4 border-yellow-500 flex items-center justify-center shadow-lg mb-2">
              <Swords className="text-blue-700 animate-pulse" size={44} />
            </div>
          </div>
          <h1 className="text-4xl md:text-5xl font-black tracking-wider text-blue-900 drop-shadow-sm select-none">
            IT QUEST
          </h1>
          <p className="text-sm text-yellow-950 font-extrabold tracking-widest mt-1.5 max-w-lg bg-yellow-300/80 border-2 border-yellow-400 px-5 py-2 rounded-2xl shadow-3xs">
            〜 情報基礎の魔導書 〜
          </p>
          <p className="text-[10px] text-slate-600 font-bold tracking-wider mt-1.5">
            IT用語を詠唱して魔物から平和を取り戻せ！
          </p>
        </div>

        {/* コンセプト文・解説 */}
        <div className={`bg-blue-900 border-4 border-double border-white p-5 rounded-xl max-w-lg text-white leading-relaxed shadow-xl flex flex-col gap-3 font-sans relative ${isHQ ? 'hq-rpg-panel' : ''}`}>
          <div className="absolute -top-1.5 -left-1.5 w-3 h-3 bg-yellow-400 rounded-full border-2 border-white"></div>
          <div className="absolute -top-1.5 -right-1.5 w-3 h-3 bg-yellow-400 rounded-full border-2 border-white"></div>
          <div className="absolute -bottom-1.5 -left-1.5 w-3 h-3 bg-yellow-400 rounded-full border-2 border-white"></div>
          <div className="absolute -bottom-1.5 -right-1.5 w-3 h-3 bg-yellow-400 rounded-full border-2 border-white"></div>

          <p className="border-b border-blue-700 pb-2.5 font-bold text-center text-yellow-300 text-sm">
            【あそびかた】 クイズに答えて魔物をやっつけよう！
          </p>
          <div className="text-left space-y-2 text-xs font-semibold">
            <div className="flex items-start gap-2 text-blue-105">
              <span className="text-yellow-350 font-bold shrink-0">▶ たたかう:</span>
              <span>出題されるIT用語の意味を正確に解答してください。正解でモンスターに大ダメージ！</span>
            </div>
            <div className="flex items-start gap-2 text-blue-105">
              <span className="text-yellow-350 font-bold shrink-0">▶ おたから:</span>
              <span>勝利すると、ステータスが永続アップする『IT用語カード』を提示された3枚から1枚選んでゲットできます。</span>
            </div>
          </div>
        </div>

        {/* プレイヤーの進捗状況概要 */}
        <div className={`flex flex-col gap-4 max-w-2xl w-full bg-white/90 backdrop-blur-xs border-2 border-blue-400 p-5 rounded-2xl text-blue-950 shadow-lg z-10 font-sans ${isHQ ? 'hq-rpg-panel' : ''}`}>
          
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 divide-y sm:divide-y-0 sm:divide-x divide-blue-150 items-center text-center">
            
            {/* コレクション */}
            <div className="flex flex-col items-center py-2 sm:py-0">
              <span className="text-blue-600 text-[10.5px] uppercase tracking-wider font-extrabold mb-1">コレクション</span>
              <span className="text-blue-900 text-2xl font-black font-mono">
                {uniqueCollectedCount} <span className="text-blue-400 text-sm font-bold">/ {totalUniqueCards}</span>
              </span>
            </div>

            {/* 魔導書レベル */}
            <div className="flex flex-col items-center py-2 sm:py-0 sm:px-4">
              <span className="text-blue-600 text-[10.5px] uppercase tracking-wider font-extrabold mb-1.5 select-none">魔導書レベル</span>
              <div className="flex flex-col items-center gap-1.5 w-full min-w-[125px]">
                <div className={getLevelBadgeStyle(currentLevel)}>
                  Lv. {currentLevel}
                </div>
                {/* レベルアップバー */}
                {currentLevel !== 99 && (
                  <div className="w-full flex flex-col items-center mt-1">
                    <div className="w-24 bg-slate-200 h-1.5 rounded-full overflow-hidden border border-slate-300 relative">
                      <div 
                        className="bg-indigo-500 h-full rounded-full transition-all duration-300"
                        style={{ width: `${Math.min(100, levelUpRatio)}%` }}
                      ></div>
                    </div>
                    <span className="text-[8px] font-bold text-slate-500 mt-1">
                      次まであと {cardsNeededForNextLevel} 枚
                    </span>
                  </div>
                )}
                {currentLevel === 99 && (
                  <span className="text-[8.5px] font-black text-amber-600 animate-pulse mt-0.5 leading-none">
                     ★ 極限レジェンドコレクター ★
                  </span>
                )}
              </div>
            </div>

            {/* 最短クリア記録 */}
            <div className="flex flex-col items-center py-2 sm:py-0">
              <span className="text-blue-600 text-[10.5px] uppercase tracking-wider font-extrabold mb-1">最短クリア記録</span>
              <span className="text-emerald-700 text-2xl font-black">
                {bestTime ? formatTime(bestTime) : '未クリア'}
              </span>
            </div>

          </div>

          {/* レア度別のコレクション状況 */}
          <div className="border-t border-blue-100 pt-3.5 mt-2.5 flex flex-col items-center w-full">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 justify-center w-full">
              {rarityBreakdown.map((item) => {
                return (
                  <div 
                    key={item.rarity} 
                    onClick={toggleDetails}
                    className={`flex flex-col p-3 rounded-xl border-2 font-sans shadow-xs cursor-pointer hover:scale-[1.03] active:scale-98 transition-all duration-200 select-none ${getRarityBadgeColor(item.rarity)}`}
                    title="クリックですべての詳細進捗を一括開閉"
                  >
                    <div className="text-[12px] font-black tracking-wider text-center border-b border-current/25 pb-1 mb-2">
                      {item.rarity}
                    </div>
                    
                    {/* 基本（1枚目）の開放数 */}
                    <div className="flex justify-between items-center text-[10px] font-black text-slate-800 leading-none">
                      <span></span>
                      <span className="font-mono font-black text-slate-905">{item.firstCount}<span className="text-[7.5px] font-normal text-slate-400">/{item.total}</span></span>
                    </div>
                    {item.total > 0 && (
                      <div className="w-full bg-black/10 dark:bg-white/20 h-1.5 rounded-full overflow-hidden mt-1.5 mb-1.5">
                        <div 
                          className="bg-current h-full rounded-full transition-all duration-350" 
                          style={{ width: `${Math.min(100, (item.firstCount / item.total) * 100)}%` }}
                        ></div>
                      </div>
                    )}

                    {/* ２，３枚目の開放状況（タップ・クリックで一括で開く） */}
                    {showDetails && (
                      <div className="grid grid-cols-2 gap-1 pt-1.5 mt-1 bg-black/5 rounded p-1 text-[9px] font-bold text-slate-700 animate-fade-in">
                        <div className="text-center">
                          <span className="block text-[7.5px] text-slate-400 font-sans leading-none mb-0.5">2nd</span>
                          <span className="font-mono font-black text-slate-800">{item.secondCount}<span className="text-[7px] font-normal text-slate-400">/{item.total}</span></span>
                        </div>
                        <div className="text-center border-l border-current/20">
                          <span className="block text-[7.5px] text-slate-400 font-sans leading-none mb-0.5">3rd</span>
                          <span className="font-mono font-black text-slate-800">{item.thirdCount}<span className="text-[7px] font-normal text-slate-400">/{item.total}</span></span>
                        </div>
                      </div>
                    )}

                    {/* 展開インジケータ（シンプルに▼ / ▲のみ） */}
                    <div className="text-center text-[10px] font-black mt-1.5 text-slate-500 border-t border-dashed border-current/15 pt-1.5 leading-none">
                      {showDetails ? '▲' : '▼'}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

        </div>

        {/* メインアクションボタン */}
        <div className="relative z-20 flex flex-col gap-4 w-full justify-center max-w-2xl mt-4 text-xs font-bold font-sans">
          
          {/* しれんのほこら（デイリーチャレンジ） */}
          {!isDailyDone && (
            <div className="relative w-full">
              {/* ちょっと動く感じのアピールポップアップバッジ */}
              <div className="absolute -top-3.5 left-2 z-35 pointer-events-none select-none flex items-center gap-1.5 bg-gradient-to-r from-red-500 to-orange-500 text-[10px] text-white px-2.5 py-0.5 rounded-full border border-red-300 font-extrabold shadow-md animate-[bounce_1.5s_infinite] tracking-wider">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-yellow-300 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-yellow-400"></span>
                </span>
                <span>DAILY</span>
                <span className="text-[8px] bg-red-700/50 px-1.5 py-0.5 rounded text-yellow-200 font-black">QUEST</span>
              </div>

              <button
                onClick={onStartDailyChallenge}
                className="w-full py-4 px-4 bg-gradient-to-r from-cyan-600 via-teal-600 to-emerald-600 border-cyan-400 hover:brightness-110 hover:shadow-xl text-white cursor-pointer font-extrabold rounded-xl shadow-lg active:scale-95 transition-all flex items-center justify-center gap-2 border-2 uppercase tracking-wider text-sm"
                id="open-daily-challenge-btn"
              >
                <Swords size={16} className="animate-bounce text-cyan-200" />
                <span>しれんのほこら</span>
              </button>
            </div>
          )}

          {/* ときのかいろう（タイムアタック） */}
          {isTimeAttackUnlocked && (
            <button
              onClick={onOpenTimeAttack}
              className="w-full py-4 px-4 bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 text-white font-extrabold rounded-xl shadow-lg hover:shadow-xl hover:brightness-110 active:scale-95 transition-all cursor-pointer flex items-center justify-center gap-2 border-2 border-indigo-400 uppercase tracking-wider text-sm"
              id="open-timeattack-btn"
            >
              <Timer size={16} className="animate-[spin_4s_linear_infinite] text-cyan-300" />
              <span>ときのかいろう</span>
            </button>
          )}

          <button
            onClick={onStartGame}
            className="w-full py-4 px-4 bg-gradient-to-r from-yellow-500 to-amber-500 text-white font-extrabold rounded-xl shadow-lg hover:shadow-xl hover:brightness-110 active:scale-95 transition-all cursor-pointer flex items-center justify-center gap-2 border-2 border-yellow-300 uppercase tracking-wider text-sm"
            id="start-game-btn"
          >
            <Play size={16} className="fill-white animate-pulse" />
            <span>ぼうけんにでる</span>
          </button>
          
          
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 w-full">
            <button
              onClick={onOpenTraining}
              className="py-4 px-4 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold rounded-xl border-2 border-emerald-450 shadow-md active:scale-95 transition-all cursor-pointer flex items-center justify-center gap-2 uppercase tracking-wider text-xs"
              id="open-training-btn"
            >
              <Flame size={16} className="text-emerald-250 animate-pulse" />
              <span>しゅぎょう</span>
            </button>

            <button
              onClick={onOpenCollection}
              className="py-4 px-4 bg-blue-600 hover:bg-blue-700 text-white font-extrabold rounded-xl border-2 border-blue-400 shadow-md active:scale-95 transition-all cursor-pointer flex items-center justify-center gap-2 uppercase tracking-wider text-xs"
              id="view-collection-btn"
            >
              <Library size={16} className="text-blue-200" />
              <span>まどうしょ</span>
            </button>

            <button
              onClick={onOpenStats}
              className="py-4 px-4 bg-purple-600 hover:bg-purple-700 text-white font-extrabold rounded-xl border-2 border-purple-400 shadow-md active:scale-95 transition-all cursor-pointer flex items-center justify-center gap-2 uppercase tracking-wider text-xs"
              id="view-stats-btn"
            >
              <Award size={16} className="text-purple-200 animate-bounce" />
              <span>せんせき</span>
            </button>
          </div>
        </div>

      </div>

      {/* フッター */}
      <div className="max-w-4xl w-full mx-auto flex flex-wrap justify-between items-center py-4 border-t border-blue-200 z-10 text-blue-600 font-extrabold text-[10px] tracking-wider uppercase gap-2">
        <div>© 2026 IT QUEST. WITH LOVE FROM SAVANNAH LANDS.</div>
        {onOpenAdmin && userProfile?.role === 'admin' && (
          <button
            onClick={onOpenAdmin}
            className="flex items-center gap-1 text-slate-500 hover:text-amber-600 transition normal-case font-bold cursor-pointer"
          >
            <ShieldCheck size={12} className="text-amber-600" />
            <span>先生・管理者ダッシュボード</span>
          </button>
        )}
      </div>
    </div>
  );
}
