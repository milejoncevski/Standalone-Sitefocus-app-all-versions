//
//  OfflineView.swift
//  SiteFocus
//

import SwiftUI
import UIKit

struct OfflineView: View {
    var onRetry: () -> Void

    var body: some View {
        VStack(spacing: 20) {
            Spacer()

            Image(systemName: "wifi.slash")
                .resizable()
                .scaledToFit()
                .frame(width: 64, height: 64)
                .foregroundColor(Color(hex: "#4F46E5"))
                .padding()
                .background(Color(hex: "#4F46E5").opacity(0.1))
                .clipShape(Circle())

            Text("No Internet Connection")
                .font(.title2)
                .fontWeight(.bold)
                .foregroundColor(.primary)

            Text("Unable to reach SiteFocus. Please check your Wi-Fi or cellular network and tap retry.")
                .font(.subheadline)
                .multilineTextAlignment(.center)
                .foregroundColor(.secondary)
                .padding(.horizontal, 32)

            Button(action: {
                let haptic = UIImpactFeedbackGenerator(style: .light)
                haptic.impactOccurred()
                onRetry()
            }) {
                HStack(spacing: 8) {
                    Image(systemName: "arrow.clockwise")
                    Text("Retry Connection")
                        .fontWeight(.semibold)
                }
                .frame(minWidth: 180)
                .padding(.vertical, 14)
                .padding(.horizontal, 24)
                .background(Color(hex: "#4F46E5"))
                .foregroundColor(.white)
                .clipShape(RoundedRectangle(cornerRadius: 12))
                .shadow(color: Color(hex: "#4F46E5").opacity(0.3), radius: 8, x: 0, y: 4)
            }
            .padding(.top, 8)

            Spacer()
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity)
        .background(Color(UIColor.systemBackground))
    }
}
