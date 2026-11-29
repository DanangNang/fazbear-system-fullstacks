import React, { useState } from 'react';
import {
    BookOpen,
    Lock,
    FolderArchive,
    Clock,
    AlertTriangle,
    FileText,
    ChevronRight,
    ShieldAlert,
} from 'lucide-react';

const LORE_TIMELINE = [
    {
        era: '1979 - 1983 // ORIGIN ERA',
        code: 'LOG-01 // FRED-BEAR',
        title: "Fredbear's Family Diner & The Bite of '83",
        location: 'New Harmony / Hurricane, Utah',
        summary:
            'Awal mula kemitraan William Afton dan Henry Emily menciptakan animatronik Springlock pertama (Fredbear & Spring Bonnie). Insiden tragis menimpa putra bungsu Afton pada pesta ulang tahun tahun 1983.',
        keyEntities: ['Fredbear', 'Spring Bonnie', 'Nightmare Fredbear', 'Nightmare'],
        status: 'DECLASSIFIED',
    },
    {
        era: '1983 - 1985 // MISSING CHILDREN INCIDENT',
        code: 'LOG-02 // MCI-85',
        title: 'Tragedi Lima Anak Hilang & Kebangkitan Remnant',
        location: "Freddy Fazbear's Pizza (Original Location)",
        summary:
            'Lima anak menghilang di ruang belakang menggunakan kostum Spring Bonnie. The Puppet (Marionette) memberikan kehidupan baru dengan menyatukan jiwa mereka ke dalam endoskeleton Freddy, Bonnie, Chica, Foxy, dan Golden Freddy.',
        keyEntities: ['Marionette', 'Freddy Fazbear', 'Bonnie The Bunny', 'Chica The Chick', 'Foxy The Pirate', 'Golden Freddy'],
        status: 'CRITICAL LORE',
    },
    {
        era: '1985 // SUBTERRANEAN FACILITY',
        code: 'LOG-03 // CBEaR-SL',
        title: "Circus Baby's Entertainment & Rental",
        location: 'Fasilitas Bawah Tanah Afton Robotics',
        summary:
            'Animatronik Funtime dirancang dengan mekanisme rahasia di bawah tanah. Elizabeth Afton menjadi korban Circus Baby, dan seluruh endoskeleton akhirnya bergabung menjadi Ennard untuk melarikan diri.',
        keyEntities: ['Circus Baby', 'Ballora', 'Funtime Freddy (+ Bon Bon)', 'Funtime Foxy', 'Ennard'],
        status: 'DECLASSIFIED',
    },
    {
        era: '1987 // GRAND RE-OPENING',
        code: 'LOG-04 // BITE-87',
        title: 'The New Freddy Fazbear’s Pizza & The Bite of ’87',
        location: 'Lokasi Re-Opening 1987',
        summary:
            'Fazbear Entertainment memperkenalkan lini Toy animatronics dengan sistem pengenal wajah canggih, sementara unit lama (Withered) disimpan di Parts & Service sebelum insiden gigitan tahun 1987 memaksa restoran ditutup.',
        keyEntities: ['Toy Freddy', 'Toy Bonnie', 'Toy Chica', 'Mangle', 'Withered Freddy', 'Withered Foxy'],
        status: 'DECLASSIFIED',
    },
    {
        era: '1993 // FINAL NIGHT SHIFT',
        code: 'LOG-05 // SHIFT-93',
        title: 'Pengawasan Terakhir Sebelum Penutupan Permanen',
        location: "Freddy Fazbear's Pizza (1993)",
        summary:
            'Dengan anggaran daya terbatas dan pintu baja hidrolik, penjaga malam Mike Schmidt bertahan selama 7 malam menghadapi entitas klasik sebelum fasilitas akhirnya terbengkalai.',
        keyEntities: ['Freddy Fazbear', 'Bonnie The Bunny', 'Chica The Chick', 'Foxy The Pirate', 'Golden Freddy'],
        status: 'DECLASSIFIED',
    },
    {
        era: '2023 // FAZBEAR’S FRIGHT',
        code: 'LOG-06 // HORROR-30Y',
        title: 'Kebangkitan Springtrap & Kebakaran Atraksi Horor',
        location: "Fazbear's Fright: The Horror Attraction",
        summary:
            'Tiga puluh tahun setelah restoran ditutup, kru atraksi horor menemukan ruang rahasia yang disegel berisi Springtrap. Kebakaran besar melanda gedung di akhir minggu.',
        keyEntities: ['Springtrap', 'Phantom Freddy', 'Phantom Chica', 'Phantom Foxy'],
        status: 'CRITICAL LORE',
    },
    {
        era: '2023+ // THE LABYRINTH',
        code: 'LOG-07 // CONNECTION-TERMINATED',
        title: 'Rencana Henry Emily & Pembebasan Jiwa (FFPS)',
        location: "Freddy Fazbear's Pizza Place (Labyrinth)",
        summary:
            'Henry Emily memancing seluruh entitas yang tersisa (Scraptrap, Scrap Baby, Molten Freddy, dan Lefty) ke dalam labirin bawah tanah untuk mengakhiri kutukan Fazbear dengan api.',
        keyEntities: ['Scraptrap', 'Scrap Baby', 'Molten Freddy', 'Lefty', 'Helpy'],
        status: 'TERMINATED',
    },
    {
        era: 'MODERN ERA // VR & MEGA PIZZAPLEX',
        code: 'LOG-08 // ANOMALY-SB',
        title: 'Anomali Digital Glitchtrap & Insiden Mega Pizzaplex',
        location: "Freddy Fazbear's Mega Pizzaplex",
        summary:
            'Kode sirkuit lama memunculkan entitas digital Glitchtrap yang memengaruhi Vanny, sementara di Mega Pizzaplex yang megah, Glamrock Freddy mengalami malfungsi mode aman dan melindungi Gregory.',
        keyEntities: ['Glitchtrap', 'Vanny', 'Glamrock Freddy', 'Roxanne Wolf', 'Montgomery Gator', 'The Blob', 'Burntrap'],
        status: 'ACTIVE ANOMALY',
    },
];

export default function StoryGameSection({ animatronicsCount, onNavigateArchives }) {
    const targetCount = 70;
    const isUnlocked = animatronicsCount >= targetCount;
    const progressPercent = Math.min((animatronicsCount / targetCount) * 100, 100);
    const [selectedChapter, setSelectedChapter] = useState(LORE_TIMELINE[0]);

    return (
        <div className="space-y-6">
            {/* Header Banner */}
            <section className="bg-[#141414] border border-[#2E2E2E] rounded-xl p-6 relative overflow-hidden shadow-xl">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                        <div className="flex items-center gap-2 text-xs font-mono text-[#EA580C] uppercase tracking-wider font-semibold mb-1">
                            <BookOpen className="w-4 h-4" />
                            <span>CLASSIFIED // LORE & INCIDENT TIMELINE</span>
                        </div>
                        <h1 className="text-2xl sm:text-3xl font-bold uppercase tracking-wide text-[#F5F5F5] font-['Chakra_Petch',sans-serif]">
                            Story Game & Incident Chronicles
                        </h1>
                        <p className="text-xs sm:text-sm text-[#A3A3A3] mt-1">
                            Arsip kronologi rahasia di balik sejarah Fazbear Entertainment dari era 1983 hingga insiden Mega Pizzaplex.
                        </p>
                    </div>

                    <div className="px-4 py-2.5 rounded-lg bg-[#1F1F1F] border border-[#2E2E2E] font-mono text-right shrink-0">
                        <div className="text-[11px] text-[#A3A3A3]">CLEARANCE STATUS</div>
                        <div className={`text-sm font-bold ${isUnlocked ? 'text-emerald-400' : 'text-[#EA580C]'}`}>
                            {isUnlocked ? 'FULL ARCHIVE UNLOCKED' : `${animatronicsCount} / ${targetCount} LOGGED`}
                        </div>
                    </div>
                </div>
            </section>

            {/* Jika Belum Terbuka (Akun biasa dengan < 70 entitas) */}
            {!isUnlocked ? (
                <section className="bg-[#141414] border-2 border-dashed border-[#2E2E2E] rounded-xl p-8 sm:p-14 text-center relative overflow-hidden shadow-2xl">
                    <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(234,88,12,0.08),transparent_65%)] pointer-events-none" />

                    <div className="relative z-10 max-w-xl mx-auto flex flex-col items-center">
                        <div className="w-16 h-16 rounded-2xl bg-[#1F1F1F] border border-[#EA580C]/60 flex items-center justify-center text-[#EA580C] mb-5 shadow-[0_0_25px_rgba(234,88,12,0.25)]">
                            <Lock className="w-8 h-8" />
                        </div>

                        <div className="text-xs font-mono uppercase tracking-widest text-[#FB923C] mb-2">
                            RESTRICTED ARCHIVE // LOCKED
                        </div>

                        <h2 className="text-2xl sm:text-3xl font-extrabold uppercase tracking-wider text-[#F5F5F5] font-['Chakra_Petch',sans-serif] leading-snug">
                            Terbuka Jika Seluruh 70 Animatronic Sudah Ditemukan
                        </h2>

                        <div className="w-full max-w-md mt-6 space-y-2">
                            <div className="flex items-center justify-between text-xs font-mono">
                                <span className="text-[#A3A3A3]">PROGRES PENEMUAN ENTITAS:</span>
                                <span className="text-[#EA580C] font-bold">
                                    {animatronicsCount} / {targetCount} ANIMATRONIC
                                </span>
                            </div>
                            <div className="w-full h-2.5 rounded-full bg-[#0A0A0A] border border-[#2E2E2E] overflow-hidden">
                                <div
                                    className="h-full bg-[#EA580C] transition-all duration-500 shadow-[0_0_10px_#EA580C]"
                                    style={{ width: `${progressPercent}%` }}
                                />
                            </div>
                        </div>

                        <button
                            type="button"
                            onClick={onNavigateArchives}
                            className="mt-7 inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#1F1F1F] hover:bg-[#2A2A2A] border border-[#2E2E2E] hover:border-[#EA580C] text-xs font-mono text-[#F5F5F5] uppercase tracking-wider cursor-pointer transition-colors"
                        >
                            <FolderArchive className="w-4 h-4 text-[#EA580C]" />
                            <span>Tambah Data di Archives</span>
                        </button>
                    </div>
                </section>
            ) : (
                /* TAMPILAN TERBUKA: INTERACTIVE LORE TIMELINE */
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                    {/* Daftar Bab Kronologi (Kiri) */}
                    <section className="lg:col-span-5 space-y-2.5">
                        {LORE_TIMELINE.map((chapter) => {
                            const isSelected = selectedChapter.code === chapter.code;
                            return (
                                <button
                                    key={chapter.code}
                                    type="button"
                                    onClick={() => setSelectedChapter(chapter)}
                                    className={`w-full text-left p-4 rounded-xl border transition-all cursor-pointer flex items-center justify-between gap-3 ${isSelected
                                        ? 'bg-[#1F1F1F] border-[#EA580C] shadow-[0_0_18px_rgba(234,88,12,0.2)]'
                                        : 'bg-[#141414] border-[#2E2E2E] hover:border-[#EA580C]/50'
                                        }`}
                                >
                                    <div className="min-w-0">
                                        <div className="text-[11px] font-mono text-[#EA580C] font-semibold">
                                            {chapter.era}
                                        </div>
                                        <div className="text-sm sm:text-base font-bold text-[#F5F5F5] uppercase font-['Chakra_Petch',sans-serif] truncate mt-0.5">
                                            {chapter.title}
                                        </div>
                                    </div>
                                    <ChevronRight
                                        className={`w-4 h-4 shrink-0 transition-transform ${isSelected ? 'text-[#EA580C] translate-x-0.5' : 'text-[#525252]'
                                            }`}
                                    />
                                </button>
                            );
                        })}
                    </section>

                    {/* Pembaca Dokumen Lore Detail (Kanan) */}
                    <section className="lg:col-span-7 bg-[#141414] border border-[#2E2E2E] rounded-xl p-6 sm:p-8 shadow-2xl flex flex-col justify-between space-y-6">
                        <div className="space-y-5">
                            <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-[#2E2E2E]">
                                <span className="px-2.5 py-1 rounded bg-[#EA580C]/15 border border-[#EA580C]/40 text-xs font-mono text-[#FB923C] font-bold">
                                    {selectedChapter.code}
                                </span>
                                <span className="inline-flex items-center gap-1.5 text-xs font-mono text-emerald-400">
                                    <ShieldAlert className="w-3.5 h-3.5" />
                                    {selectedChapter.status}
                                </span>
                            </div>

                            <div>
                                <div className="flex items-center gap-2 text-xs font-mono text-[#A3A3A3] mb-1">
                                    <Clock className="w-3.5 h-3.5 text-[#EA580C]" />
                                    <span>{selectedChapter.era} • {selectedChapter.location}</span>
                                </div>
                                <h2 className="text-2xl sm:text-3xl font-bold uppercase tracking-wide text-[#F5F5F5] font-['Chakra_Petch',sans-serif]">
                                    {selectedChapter.title}
                                </h2>
                            </div>

                            <div className="p-4 rounded-lg bg-[#0A0A0A] border border-[#2E2E2E] text-sm text-[#D4D4D4] leading-relaxed">
                                <div className="flex items-center gap-1.5 text-[11px] font-mono text-[#EA580C] uppercase mb-2">
                                    <FileText className="w-3.5 h-3.5" />
                                    <span>INCIDENT TRANSCRIPT</span>
                                </div>
                                <p>{selectedChapter.summary}</p>
                            </div>

                            <div>
                                <div className="text-xs font-mono text-[#A3A3A3] uppercase mb-2.5 flex items-center gap-1.5">
                                    <AlertTriangle className="w-3.5 h-3.5 text-[#EA580C]" />
                                    <span>Entitas Terkait Dalam Insiden:</span>
                                </div>
                                <div className="flex flex-wrap gap-2">
                                    {selectedChapter.keyEntities.map((name) => (
                                        <span
                                            key={name}
                                            className="px-3 py-1 rounded-lg bg-[#1F1F1F] border border-[#2E2E2E] text-xs font-mono text-[#FB923C]"
                                        >
                                            {name}
                                        </span>
                                    ))}
                                </div>
                            </div>
                        </div>

                        <div className="pt-4 border-t border-[#2E2E2E] flex items-center justify-between text-[11px] font-mono text-[#737373]">
                            <span>FAZBEAR ARCHIVES // LORE DATABASE</span>
                            <span>VERIFIED BY SECURITY CLEARANCE</span>
                        </div>
                    </section>
                </div>
            )}
        </div>
    );
}