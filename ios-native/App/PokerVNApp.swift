import SwiftUI
import PokerCore

@main
struct PokerVNApp: App {
    @State private var app = AppModel()
    @Environment(\.scenePhase) private var phase

    var body: some Scene {
        WindowGroup {
            RootView()
                .environment(app)
                .tint(Theme.gold)
        }
        .onChange(of: phase) { _, p in if p != .active { app.flush() } }
    }
}

struct RootView: View {
    @Environment(AppModel.self) private var app
    @Environment(\.scenePhase) private var phase
    private let minute = Timer.publish(every: 60, on: .main, in: .common).autoconnect()

    var body: some View {
        @Bindable var app = app
        TabView(selection: $app.tab) {
            HomeTab().tabItem { Label("Học", systemImage: "graduationcap") }.tag(AppTab.home)
            RangeHubView().tabItem { Label("Range", systemImage: "square.grid.3x3.fill") }.tag(AppTab.range)
            PracticeTab().tabItem { Label("Luyện tập", systemImage: "target") }.tag(AppTab.practice)
            TournamentsTab().tabItem { Label("Giải đấu", systemImage: "trophy") }.tag(AppTab.tournaments)
            ProfileTab().tabItem { Label("Tôi", systemImage: "person.crop.circle") }.tag(AppTab.profile)
        }
        .overlay(alignment: .top) {
            VStack(spacing: 6) {
                ForEach(app.toasts) { t in
                    Text(t.text).font(.subheadline.weight(.semibold)).padding(.horizontal, 14).padding(.vertical, 10)
                        .background(.regularMaterial, in: Capsule()).shadow(radius: 6, y: 2)
                        .transition(.move(edge: .top).combined(with: .opacity))
                }
            }
            .padding(.top, 6)
            .allowsHitTesting(false)
            .accessibilityElement(children: .combine)
        }
        .onReceive(minute) { _ in if phase == .active { app.addStudyMinute() } }
    }
}

struct HomeTab: View {
    @Environment(AppModel.self) private var app
    var body: some View {
        @Bindable var app = app
        NavigationStack(path: $app.homePath) {
            DashboardView()
                .navigationDestination(for: Route.self) { RouteView(route: $0) }
        }
    }
}

struct PracticeTab: View {
    @Environment(AppModel.self) private var app
    var body: some View {
        @Bindable var app = app
        NavigationStack(path: $app.practicePath) {
            PracticeHubView()
                .navigationDestination(for: Route.self) { RouteView(route: $0) }
        }
    }
}

struct TournamentsTab: View {
    @Environment(AppModel.self) private var app
    var body: some View {
        @Bindable var app = app
        NavigationStack(path: $app.tournamentPath) {
            TournamentsView()
                .navigationDestination(for: Route.self) { RouteView(route: $0) }
        }
    }
}

struct ProfileTab: View {
    @Environment(AppModel.self) private var app
    var body: some View {
        @Bindable var app = app
        NavigationStack(path: $app.profilePath) {
            ProgressScreen()
                .navigationDestination(for: Route.self) { RouteView(route: $0) }
        }
    }
}

/// Bảng ánh xạ Route → màn hình
struct RouteView: View {
    let route: Route
    var body: some View {
        switch route {
        case .academy: AcademyView()
        case .lesson(let id): LessonView(lessonID: id)
        case .trainer: TrainerView()
        case .quiz: QuizView()
        case .daily: DailyView()
        case .potOdds: PotOddsView()
        case .equity: EquityView()
        case .ev: EVView()
        case .analyzer: AnalyzerView()
        case .festival(let id): FestivalView(festivalID: id)
        case .settings: SettingsView()
        }
    }
}
